/* The fifteen perfumes, with the notes exactly as each product page lists them (read on 27 Dec 2026), and what can go in the still.
   Only the colour of the oil (c) is mine. */
const P=(id,name,has,notes,c,attar)=>({id,name,has:has.split(' '),notes,c,attar:!!attar,href:'https://www.nasoprofumi.com/products/'+id})
const N=(top,heart,base)=>[['Top',top],['Heart',heart],['Base',base]]
export const PERFUMES=[
 P('mud-infused-in-oud','Mud Infused in Oud','oud rain citrus',N('Natural Mandarin Oil','Natural Mud Extract, “Mitti”','Natural Wood Attar'),'#8a4a1c',1),
 P('khus-noir','Khus Noir','khus cedar citrus',N('Bergamot, Green lime, Neroli','Geranium, Lavender, Clarysage','Indian Khus, Musk, Cedarwood'),'#7f8f2e'),
 P('rose-santal-1','Rose Santal','rose cedar citrus',N('Natural Mandarin Oil','Natural Indian Rose Extract, Natural Cedar Extract','Natural Cedarwood Extract, Pure yellow musk attar'),'#d8586a'),
 P('mint-infused-in-rose-limone','Mint Infused in Rose & Lemon','mint rose citrus',N('Mandarin Oil','Mint extract','Natural red rose attar'),'#e58a78',1),
 P('basil-infused-in-sambac','Basil Infused in Sambac','jasmine basil',N('Mogra Oil','Natural Jasmine Attar','Basil Leaf Extract'),'#d9c860',1),
 P('gardenia-marigold','Gardenia Marigold','marigold sandal citrus',N('Pure Indian Marigold, Extract Orange Blossom','Pure Gardenia Extract','Sandalwood and Yellow musk with a hint of Cardamom'),'#f0951c',1),
 P('royal-quest','Royal Quest','sandal citrus jasmine khus rain berries',N('Fresh Orange, Grapefruit, Raspberry','Jasmine, Patchouli','Vetiver, Mitti, Sandalwood'),'#d9a440'),
 P('saffron-infused-in-musk-amber','Saffron Infused in Musk & Amber','saffron',N('Musk oil','Natural Saffron Attar','Amber Extract'),'#e2571a',1),
 P('pepper-infused-in-wood','Pepper Infused in Wood','pepper cedar',N('Natural Cedar Wood Essence','Pepper Extract','Natural Cedar Oil'),'#a56a2c',1),
 P('tabac','Tabac','tobacco oud',N('Tobacco Leaf Extract, Sweet Amber Extract','Tobacco Vanilla, Oud al ruh','Tonka Bean Extract, Tobacco Attar'),'#8c4a16',1),
 P('mahogany-cocoa-cinnamon','Mahogany Cocoa Cinnamon','cocoa',N('Cacao, Nutmeg','Cinnamon, Coffee','Bay leaves, Ginger'),'#6d2c14'),
 P('tamarind-infused-in-bergamot','Tamarind Infused in Bergamot','tamarind citrus',N('Natural Tamarind Oil','Natural Italian Bergamot Oil','Natural Tamarind Extract'),'#b9702a',1),
 P('blackcurrent-infused-in-lilac','Blackcurrant Infused in Lilac','berries rose cedar',N('Blackcurrant leaf extract, Hints of strawberry','Raspberry extract, pomegranate extract','Bulgarian Pink rose, Cedar wood oil'),'#a02a56',1),
 P('mumbaihigh','Mumbai High','salt khus rain jasmine oud',N('Jasmine, Clay, Salt','Patchouli, Vetiver','Black oud, Seashells, Mud'),'#5f8a86'),
 // this page shows no top/heart/base list, so these are the ingredients its description names
 P('palo-santo-updated','Palo Santo','citrus mint rose',[['In it','Citrus, Mint, Bulgarian rose, Palo Santo']],'#e6cf52',1)]
/* what to feed: name, the words it matches in the notes, vapour colour */
export const FEED={
 rose:['Rose',/rose/i,'#ff8fa0'],jasmine:['Jasmine',/jasmine|mogra/i,'#fff3cf'],marigold:['Marigold',/marigold/i,'#ffab3a'],
 rain:['First rain',/mud|mitti|clay/i,'#d99a6a'],khus:['Khus',/khus|vetiver/i,'#c5c86a'],sandal:['Sandal',/sandalwood/i,'#f0c890'],
 oud:['Oud',/\boud\b/i,'#c98a5a'],cedar:['Cedar',/cedar ?-?wood|cedar/i,'#eaa878'],citrus:['Citrus',/mandarin|bergamot|lime|orange blossom|orange|grapefruit|citrus/i,'#ffd84a'],
 mint:['Mint',/mint/i,'#a8e6b0'],basil:['Tulsi',/basil leaf/i,'#a9d078'],
 berries:['Berries',/blackcurrant leaf|raspberry|strawberry|pomegranate/i,'#e8709a'],saffron:['Saffron',/saffron/i,'#ff8a3a'],pepper:['Pepper',/pepper/i,'#d8c8b0'],
 tobacco:['Tobacco',/tobacco/i,'#d89a50'],cocoa:['Cocoa',/cacao/i,'#c88a68'],tamarind:['Tamarind',/tamarind/i,'#e0a060'],salt:['Sea salt',/salt|seashells/i,'#cfeaf2']}
/* every perfume that lists all of the picks, best match first: what matters is how early the pick stands in its list */
export const match=picks=>PERFUMES.filter(p=>picks.every(k=>p.has.includes(k))).map(p=>[picks.reduce((s,k)=>s+p.has.indexOf(k),0)+p.has.length*.01,p]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
export const goesWith=picks=>new Set(match(picks).flatMap(p=>p.has))
