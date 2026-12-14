"""A short original D major bell and flute signature."""
import numpy as np,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
rate=44100
t=np.arange(int(rate*4.8))/rate
rand=np.random.default_rng(39)
tau=np.pi*2
def ramp(t):
 u=np.clip(t,0,1)
 return u*u*(3-2*u)
def bell(delay,f):
 x=np.maximum(t-delay,0)
 return ramp(x/.012)*sum(a*np.exp(-x*d)*np.sin(tau*x*f*k) for a,d,k in [(1,1.5,1),(.21,1.55,1.004),(.35,2,2.01),(.13,3,2.73),(.05,5,4.13)])
y=.32*bell(.05,587.33)+.12*bell(.43,880)+.09*bell(2.3,1174.66)
x=t-.38
notes=-.4+.4*ramp(x/.10)+3*ramp((x-.59)/.12)+2*ramp((x-1.03)/.17)-2*ramp((x-1.75)/.18)-3*ramp((x-2.06)/.18)-4*ramp((x-2.58)/.2)
vibr=.06*np.sin(tau*5*x)*ramp(x/.4)
ph=tau*np.cumsum(369.994*2**((notes+vibr)/12))/rate
air=sosfilt(butter(2,[1200,6100],fs=rate,btype='band',output='sos'),rand.normal(size=len(x)))
env=ramp(x/.17)*ramp((3.75-x)/1.03)*(.88+.09*np.sin(5*x)+.025*np.sin(28*x))
y+=env*(.46*np.sin(ph)+.053*np.sin(2*ph)+.024*np.sin(3*ph)+.02*air)
y+=.045*ramp(t/.6)*ramp((4.5-t)/1.9)*(np.sin(tau*146.83*t)+.65*np.sin(tau*220*t))
z=t[:2*rate]
ir=rand.normal(size=len(z))*np.exp(-z*3.6)*ramp(z/.04)
ir=sosfilt(butter(2,4500,fs=rate,output='sos'),ir)
y+=fftconvolve(y,.44*ir/np.linalg.norm(ir))[:len(t)]
y*=ramp((4.8-t)/.68)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(rate),'-ac','1','-i','-','-b:a','128k','opening.mp3'],input=(y/max(abs(y))*19400).astype('<i2').tobytes(),check=True)
