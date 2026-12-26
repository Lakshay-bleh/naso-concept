"""cuts the web fonts down to what the page needs: python tools/fonts.py FOLDER_WITH_TTFS"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
L=[*range(32,127),0xa0,0xe9,0x2013,0x2014,0x2018,0x2019,0x201c,0x201d,0x2026,0x20b9,0x2192]
for src,dst,U in(('Rakkas-Regular','rakkas',L),('Anek','anek',L),('YatraOne-Regular','yatra',[*map(ord,'इत्र')])):
    f=TTFont(f'{sys.argv[1]}/{src}.ttf')
    if src=='Anek':f=instancer.instantiateVariableFont(f,{'wdth':88,'wght':(400,700)})
    o=subset.Options();o.flavor='woff2';o.layout_features=['*'];o.hinting=False
    s=subset.Subsetter(o);s.populate(unicodes=U);s.subset(f);subset.save_font(f,f'src/fonts/{dst}.woff2',o)
