"""Removes the Wi-Fi password written on the whiteboard in r_apr1.mp4 (median fill over the board area)."""
import subprocess,numpy as np,os,sys
from PIL import Image,ImageFilter
f=sys.argv[1];W,H=1080,1920;x0,x1,y0,y1=172,480,712,782;P=30
rd=subprocess.Popen(['ffmpeg','-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
wr=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-i',f,'-map','0:v','-map','1:a','-c:a','copy','-c:v','libx264','-preset','fast','-crf','14','-g','15','-pix_fmt','yuv420p',f+'.tmp.mp4'],stdin=subprocess.PIPE)
m=np.zeros((y1-y0,x1-x0));m[6:-6,6:-6]=255
m=np.asarray(Image.fromarray(m.astype('u1')).filter(ImageFilter.GaussianBlur(3)))[...,None]/255.
while len(b:=rd.stdout.read(W*H*3))==W*H*3:
    a=np.frombuffer(b,'u1').reshape(H,W,3).copy()
    big=Image.fromarray(a[y0-P:y1+P,x0-P:x1+P]).filter(ImageFilter.MedianFilter(41))
    fill=np.asarray(big)[P:-P,P:-P];a[y0:y1,x0:x1]=(a[y0:y1,x0:x1]*(1-m)+fill*m).astype('u1');wr.stdin.write(a.tobytes())
wr.stdin.close();assert wr.wait()==0;os.replace(f+'.tmp.mp4',f)
