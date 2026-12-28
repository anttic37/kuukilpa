"""Uutisten maailmankuvat (kuvapalvelu): tv/m_<maa>_<vuosi><k|s>.jpg (k kevät, s syksy). Tekstit ovat index.html:n taulukossa MAAI. Kuvissa ei ole oikeita, tunnistettavia henkilöitä.
Käyttö: python3 tee_maailma.py <välikansio> [us_1957 …]"""
import sys,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from tee_kuva import tee
YHT='''Realistic press photograph from the year given, as shown in a television news broadcast. Natural period colours, authentic clothes, vehicles, buildings and light, believable everyday detail, documentary composition with one clear subject. Any people are anonymous invented members of the public, small, from behind or in groups; no politicians, celebrities or recognisable real persons. No captions, no readable text, no watermark, no film border, no added grain. Keep the bottom fifth of the picture calm (a caption bar will cover it).
'''
K={
'us_1956s':'Autumn 1956, Atlantic coast. A cable-laying ship close to a rocky shore, workers hauling a thick black undersea cable up the beach on rollers.',
'us_1957s':'September 1957, New York. A Broadway theatre street at night, bright bulbs of a marquee without readable letters, elegant crowd arriving in taxis, wet asphalt.',
'us_1958k':'May 1958, New York. A ticker-tape parade between skyscrapers: air full of paper strips, huge crowds on the pavements, open cars far away in the distance.',
'us_1959k':'Spring 1959, North America. A large ocean cargo ship rising in a huge concrete canal lock, people watching from the edge, spring light.',
'us_1960k':'February 1960, North Carolina. Four neatly dressed young Black students sitting calmly side by side at a long lunch counter, seen from behind, empty cups, a waitress far away.',
'us_1961k':'1961. A group of young American volunteers with suitcases walking to a propeller airliner, seen from behind, morning light.',
'us_1962k':'April 1962, Seattle. A slender futuristic observation tower with a saucer-shaped top, a sleek monorail train passing, fairground visitors, blue sky.',
'us_1963k':'January 1963. A grand museum hall with a very long queue of people in winter coats seen from behind, a small framed old portrait painting far away behind guards and ropes.',
'us_1964s':'July 1964, United States. Black and white families sitting together at the tables of a bright roadside restaurant with big windows, relaxed summer day, seen from a distance.',
'us_1965k':'April 1965, Houston. Inside a gigantic domed stadium with a translucent roof grid, a baseball field, tens of thousands of spectators, sun rays from above.',
'us_1966k':'Spring 1966, Mediterranean coast of Spain. Grey navy ships and a small white research submarine on calm sea near a dry hilly shore, sailors at work seen from a distance.',
'su_1956s':'November 1956, Melbourne. An Olympic stadium full of spectators, small distant runners on a red cinder track, flags along the rim, summer light.',
'su_1957k':'1957, Siberia. A construction site of a new science town in a birch and pine forest: a first white institute building in scaffolding, lorries on a sandy road, workers far away.',
'su_1958s':'August 1958, Volga river. A gigantic new hydroelectric dam with water rushing through its spillways, cranes and power lines, a small river boat in front, summer sky.',
'su_1959k':'January 1959, Havana. Cheering crowds on a sunny palm-lined avenue around a slow-moving old army truck, colonial buildings, people seen from behind.',
'su_1960k':'May 1960, Moscow. An exhibition hall where visitors seen from behind look at twisted metal wreckage of a dark aircraft lying on low platforms behind ropes.',
'su_1961s':'November 1961, Siberia. An enormous concrete dam under construction across a wide river between snowy pine hills, tower cranes, floodlights at dusk.',
'su_1962k':'June 1962, Chile. A football stadium with snowy Andes mountains behind, small distant players in yellow and in red shirts, a packed crowd.',
'su_1963k':'March 1963, Stockholm. An ice hockey rink with players in red jerseys celebrating far away on the ice, spectators in hats and winter coats seen from behind.',
'su_1964k':'May 1964, Egypt. A gigantic rock-fill dam construction site on the Nile in the desert, water rushing into a new diversion canal, excavators and thousands of small workers.',
'su_1965s':'Autumn 1965, Soviet Union. A large bright factory hall with rows of machine tools and half-finished tractors, workers in overalls seen from behind.',
'su_1966s':'August 1966, Volga region. Surveyors with a tripod on a vast grassy steppe by a wide river, wooden stakes marking a future factory, a small compact family car parked beside them.',
'us_1957k':'1957, United States. A sunny suburban lawn: teenagers throwing a plastic flying disc to each other, a two-tone car with big tail fins in the driveway.',
'us_1958s':'1958, New York airport. A gleaming new four-engine swept-wing jet airliner on the apron in the evening light, passengers in coats and hats walking up the stairs. Plain silver and blue livery without lettering.',
'us_1959s':'1959, United States. A crowd on a town square looking up as a large new American flag is raised on a flagpole on a summer day, seen from behind the crowd.',
'us_1960s':'1960, United States. A family seen from behind in their living room in the evening, watching a bright black and white television set where two tiny blurred figures stand at lecterns.',
'us_1961s':'August 1961, Berlin. Workers and soldiers seen from a distance building a wall of concrete blocks and barbed wire across a city street, people on the other side looking on.',
'us_1962s':'October 1962, Caribbean Sea. A grey American destroyer and a cargo ship with covered deck crates close to each other on the open sea, a patrol aircraft above, tense grey light.',
'us_1963s':'August 28, 1963, Washington. A vast peaceful crowd of hundreds of thousands, black and white people together in Sunday clothes, along both sides of a long reflecting pool towards a tall white obelisk, seen from far away and above.',
'us_1964k':'1964, New York. A huge open steel globe sculpture with fountains at a world fair, families strolling on wide avenues between futuristic pavilions, sunny day.',
'us_1965s':'November 1965, New York. The skyline of Manhattan completely dark during a power cut, only a full moon and car headlights on the streets, seen from a rooftop.',
'us_1966s':'1966, United States. An electronics shop window at dusk with many wooden colour television sets showing a bright colourful garden scene, passers-by stopping to look, seen from behind.',
'su_1957s':'Summer 1957, Moscow. A joyful youth festival: open decorated trucks full of young people from many countries in colourful clothes, waving, crowds on a wide avenue, balloons and doves.',
'su_1958k':'Spring 1958, Moscow. A grand concert hall seen from the back row: a small anonymous figure at a grand piano on the stage, an orchestra, a full audience, chandeliers.',
'su_1959s':'1959, the Arctic. A large new nuclear icebreaker with a black hull and a yellowish-white superstructure breaking through thick sea ice, low sun.',
'su_1960s':'1960, Moscow outskirts. Rows of brand-new five-storey apartment blocks, tower cranes, a family carrying furniture from a small truck to their new home, seen from behind.',
'su_1961k':'January 1961, Soviet Union. A bank counter: hands exchanging a thick pile of large old banknotes for a few small new ones, coins, an abacus on the wooden desk. Banknotes blurred.',
'su_1962s':'October 1962, Atlantic Ocean. A Soviet cargo ship with a black hull seen from its own bridge wing, crew members from behind watching a grey warship on the horizon, tense grey light.',
'su_1963s':'Summer 1963, Moscow. A quiet communications room with a row of large grey teleprinter machines, paper tape, one operator in a plain suit seen from behind, a desk lamp.',
'su_1964s':'October 1964, Moscow. A red-brick fortress wall and towers by a river at night, a few windows lit late in a yellow palace, black cars waiting on the wet cobblestones.',
'su_1965k':'May 9, 1965, Moscow. Elderly and middle-aged war veterans with medals seen from behind, holding flowers, watching evening fireworks above a large square.',
'su_1966k':'1966, Central Asia. Rebuilding a sunny southern city after an earthquake: tents under poplar trees, cracked mud-brick houses, cranes and building workers raising new apartment blocks behind.'}
def yksi(n):
    p=os.path.join(sys.argv[1],n+'.png')
    if not os.path.exists(p) and not tee(p,YHT+K[n]): return n+' EI'
    a=Image.open(p).convert('RGB');w,h=a.size;k=h*4//3;a.crop(((w-k)//2,0,(w+k)//2,h)).resize((960,720),Image.LANCZOS).save(f'tv/m_{n}.jpg',quality=84,optimize=True,progressive=True)
    return n
if __name__=='__main__':
    with ThreadPoolExecutor(7) as e: print(*e.map(yksi,sys.argv[2:] or K))
