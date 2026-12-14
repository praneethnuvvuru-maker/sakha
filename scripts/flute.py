"""Original 64 second bamboo flute miniature, in D, with a soft drone."""
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
import subprocess
sr=24000
rng=np.random.default_rng(92)
t=np.arange(sr*64)/sr
mix=np.zeros_like(t)
tau=2*np.pi
def smooth(x):
 x=np.clip(x,0,1)
 return x*x*(3-2*x)
def noise(size,low,high):
 a=sosfilt(butter(2,[low,high],btype='bandpass',fs=sr,output='sos'),rng.normal(size=size))
 return a/np.std(a)
# Each pair gives a scale interval and the duration before the next finger change.
phrases=[
(.65,[(0,1.45),(2,.53),(4,1.22),(7,1.6),(4,.48),(2,1.43)]),
(8.32,[(4,.64),(2,.42),(0,1.44),(-1,.44),(0,.9),(2,.62),(0,2.4)]),
(16.7,[(4,1.02),(7,.85),(9,1.15),(7,.42),(9,.4),(11,.58),(12,2.1)]),
(24.25,[(11,.96),(9,.62),(7,1.46),(6,.4),(7,.74),(4,2.42)]),
(32.65,[(2,.65),(4,.86),(7,1.8),(9,.55),(7,.66),(4,.38),(2,1.7)]),
(40.4,[(0,1.1),(2,.42),(4,1.26),(6,.6),(7,1.8),(4,1.5)]),
(48.2,[(9,.9),(7,.98),(4,.67),(2,1.18),(4,.45),(2,.58),(0,1.95)]),
(56.1,[(-5,1.2),(-1,.72),(0,.95),(2,.51),(0,3.38)])]
for start,notes in phrases:
 x=np.arange(round(sum(d for n,d in notes)*sr))/sr
 pitch=np.full_like(x,notes[0][0]-.38)
 amp=np.ones_like(x)
 pos=0
 for n,d in notes:
  slide=min(d*.32,rng.uniform(.07,.21))
  pitch+=(n-pitch[-1])*smooth((x-pos+.018)/slide)
  amp*=1-.12*np.exp(-((x-pos)/.045)**2)
  amp+=rng.uniform(.04,.16)*np.exp(-((x-pos-.16)/.25)**2)
  pos+=d
 env=smooth(x/.145)*smooth((x[-1]-x)/.46)*amp*(1-.24*x/x[-1])
 vibr=np.sin(tau*5.05*x+.7*np.sin(tau*.55*x))
 pitch+=.053*vibr*smooth(x/.68)+.018*noise(len(x),1,9)-.21*(1-smooth((x[-1]-x)/.32))
 phase=tau*np.cumsum(293.665*2**(pitch/12))/sr
 flute=np.sin(phase)+.19*env*np.sin(2*phase+.34)+.065*np.sin(3*phase+.6)+.021*np.sin(4*phase)
 air=noise(len(x),850,5700)*(.025+.047*np.exp(-x/.18))*(1+.55*np.sin(phase))
 i=round(sr*start)
 mix[i:i+len(x)]+=(flute+air)*env*(1+.025*vibr+.018*noise(len(x),2,14))
for j,f in enumerate([146.83,220,293.665,146.53]):
 phase=tau*f*t+.21*np.sin(tau*.14*t+j)
 mix+=.064*(.8+.2*np.sin(tau*.18*t+j))*(np.sin(phase)+.21*np.sin(2*phase)+.08*np.sin(3*phase))
y=np.arange(sr*3)/sr
ir=noise(len(y),180,4200)*np.exp(-y*2.9)*smooth(y/.045)
ir*=.38/np.linalg.norm(ir)
wet=fftconvolve(mix,ir)
wet[:len(ir)-1]+=wet[len(t):]
mix+=wet[:len(t)]
mix*=smooth(t/.35)*smooth((64-t)/.65)
pcm=(mix/abs(mix).max()*24700).astype('<i2')
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-b:a','64k','flute.mp3'],input=pcm.tobytes(),check=True)
