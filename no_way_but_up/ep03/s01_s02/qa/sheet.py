import sys,glob
from PIL import Image
out=sys.argv[1]; cols=int(sys.argv[2]); fs=sys.argv[3:]; w=int(1080*0.3); h=int(1920*0.3)
ims=[Image.open(f).resize((w,h)) for f in fs]; rows=(len(ims)+cols-1)//cols
sh=Image.new('RGB',(w*cols,h*rows)); [sh.paste(im,((i%cols)*w,(i//cols)*h)) for i,im in enumerate(ims)]; sh.save(out,quality=88)
