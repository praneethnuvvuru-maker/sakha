from PIL import Image,ImageChops
import subprocess
raw=subprocess.check_output(['node','scripts/birds.cjs'])
n=1020*300*4
frames=[Image.frombytes('RGBA',(1020,300),raw[i:i+n]) for i in range(0,len(raw),n)]
frames[0].save('birds.webp',save_all=True,append_images=frames[1:],duration=40,loop=0,lossless=True,method=2)
im=Image.open('birds.webp')
assert im.n_frames==150 and im.info['loop']==0
prev=None
for i in range(150):
 im.seek(i)
 alpha=im.convert('RGBA').getchannel('A')
 assert alpha.getbbox()
 if prev:assert ImageChops.difference(alpha,prev).getbbox()
 prev=alpha
