from PIL import Image,ImageDraw,ImageColor
from random import *
from math import *
seed(21)
I=Image.new('RGB',(640,400));d=ImageDraw.Draw(I);R=randint
def mix(a,b,t):return tuple(round(x+(y-x)*t) for x,y in zip(ImageColor.getrgb('#'+a),ImageColor.getrgb('#'+b)))
def line(x,y,w,c):d.line((x,y,x+w,y),c)
for a,b,l,h in [('201940','66519b',0,125),('66519b','ed92ae',125,227),('ed92ae','ffbf94',227,276)]:
 for y in range(l,h):line(0,y,640,mix(a,b,(y-l)/(h-l)))
for i in range(420):
 x,y=R(0,639),R(0,174);line(x,y,0,choice(['#b399d6','#fce2da','#8065ad']))
 if i%30==0:line(x-1,y,2,'#ffeacc');d.line((x,y-2,x,y+2),'#ffeacc')
d.ellipse((141,72,173,104),'#ffebc9');d.ellipse((149,66,178,96),'#4c3e80')
for i in range(52):
 x,y=R(-20,630),R(100,238)
 if 200<x<430:continue
 for j in range(30):
  u=R(-48,48);v=int((48-abs(u))*random()*.44)
  line(x+u,y-v,R(5,36),mix('9761a5','ffadad',max(0,min(1,(y-100-v*3)/140))))
def pine(x,y,h,c):
 d.rectangle((x-h//65,y-h,x+h//65,y),c)
 for a in range(2,int(h*.89)):
  w=int((a*.18+1)*uniform(.5,1)*(1-.4*((a*8/h)%1)))
  for s in [-1,1]:d.line((x,y-h+a,x+s*w,y-h+a+w//3),c)
for i,c in enumerate(['#a76394','#80528e','#554079','#36295d','#241e49']):
 y=0
 for x in range(640):
  y=y*.94+uniform(-2,2)
  k=int(240+i*10-abs(x-315)*(.33-i*.027)+sin(x/31+i*4)*14+sin(x/15+i)*6+y)
  d.line((x,k,x,282),c)
  if i>=2:pine(x,k+4,R(5,i*5),c)
for y in range(282,400):
 line(0,y,640,mix('754d88','211b44',(y-282)/118))
 for j in range(54):
  x=R(0,640);line(x,y,R(2,26),mix('493269','ffa499',random()*max(0,1-abs(x-295)/180)))
for x in list(range(210))+list(range(420,640)):
 h=int(320-abs(x-315)*.18+4*sin(x/18))
 d.line((x,h,x,h+R(1,7)),'#191536')
 if random()<.18:pine(x,h,R(10,24)+int(abs(x-315)*.24),'#1d193d')
for x in [24,68,95,10,585,607,640]:pine(x,302,R(151,276),'#141433')
for x in range(640):
 y=int(373-abs(x-300)*.17+sin(x/38)*7)
 d.line((x,y,x,400),'#110f28')
 for j in range(3):line(x,y+R(-5,8),R(1,6),choice(['#241944','#352255','#19142e']))
for x in [11,52,85,130,152,580,622]:pine(x,350,R(85,198),'#110f28')
# cabin
d.rectangle((444,260,547,314),'#291730')
for y in range(265,315,4):line(444,y,103,'#50233b')
d.rectangle((512,218,521,246),'#211832')
d.polygon([(428,268),(467,222),(528,222),(558,268)],'#15132e')
d.polygon([(437,268),(467,231),(495,268)],'#602d43')
for j in range(6):d.line((432+j,268,467,228+j,498,268),'#bd5153' if j==3 else '#281932')
for x,y,w,h in [(460,252,12,12),(451,277,12,20),(473,276,14,36),(505,276,30,20)]:
 d.rectangle((x-2,y-2,x+w+2,y+h+2),'#20142c')
 for a in range(h):line(x,y+a,w,mix('ff8148','ffdf81',a/h))
 for a in range(6,w,7):d.line((x+a,y,x+a,y+h),'#732839')
 line(x,y+7,w,'#732839')
for a in range(5):line(471-a*3,313+a*3,19+a*6,'#9f4648')
for x in [411,550,565,394]:pine(x,338,R(41,85),'#14112c')
for i in range(170):
 x,y=R(0,640),R(310,387)
 if x<185 or x>410:line(x,y,1,choice(['#ea937a','#934576','#6e448b']))
I.save('src/lake.png')
