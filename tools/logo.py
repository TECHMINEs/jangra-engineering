"""The Jangra Fire logo as vectors, traced from the printed label in Source material/.
Writes Website/assets/images/brand/*.svg and Website/assets/js/mark.js. Usage: python3 tools/logo.py"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'Website/assets/images/brand'
OUT.mkdir(parents=True, exist_ok=True)

BLUE, RED, YELLOW, BLACK = '#0a3f8f', '#d6200f', '#ffde00', '#14120f'

# The oval, in its own upright frame: centre 828,520.
OVAL = ('M828 237C1120 237 1400 330 1540 405C1600 437 1625 480 1625 522C1625 564 1600 607 1540 639C1400 714 1120 806 828 806'
        'C536 806 256 714 116 639C56 607 31 564 31 522C31 480 56 437 116 405C256 330 536 237 828 237Z')

def oval(colour, grow):
    """The oval filled and widened by a stroke, so its edge stays parallel to the inner line."""
    return f'<path fill="{colour}" stroke="{colour}" stroke-width="{2 * grow}" stroke-linejoin="round" d="{OVAL}"/>'

JANGRA = ('M343 378L476 336L482 376L447 392L459 672Q458 700 420 696Q392 692 318 660Q298 648 295 628L280 535L338 528L345 606Q348 634 370 633'
          'Q392 632 391 606L384 408L350 418Z'
          'M536 318L604 308L660 738L616 742L600 648L546 650L528 716L478 712ZM568 470L556 588L588 586Z'
          'M668 296L728 296L800 522L795 296L848 296L862 758L808 760L730 520L732 752L682 750Z'
          'M874 340Q874 292 920 290L990 288Q1034 290 1034 335L1034 450L986 450L980 362Q978 345 958 345Q938 345 938 362L944 674Q946 690 968 690'
          'Q990 690 990 672L988 560L966 556L960 508L1036 510L1042 710Q1040 752 1000 754L930 754Q888 752 886 715Z'
          'M1056 300L1180 328Q1212 340 1212 385L1212 505Q1210 530 1180 558L1220 695L1172 718L1114 565L1120 735L1070 740Z'
          'M1110 362L1116 500L1130 500Q1160 498 1160 476L1158 395Q1156 366 1110 362Z'
          'M1268 360L1342 370L1416 636L1372 660L1355 612L1302 616L1290 698L1238 702ZM1308 470L1302 570L1338 562Z')

FIRE = ('M128 458H266V507H196V563H257V612H196V712H128Z'
        'M289 458H359V712H289Z'
        'M387 458H492Q565 458 565 526Q565 572 528 585Q562 596 563 640Q563 690 570 712H500Q494 690 494 650Q493 612 470 612H455V712H387Z'
        'M455 507V563H472Q496 562 496 535Q496 507 472 507Z'
        'M592 458H744V507H662V563H738V610H662V665H744V712H592Z')

TILT = 'translate(548 297) rotate(-30) scale(.3333) translate(-828 -520)'

def logo(blue=BLUE, paper='#fff', surround=True):
    s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="62 116 754 658" role="img" aria-label="Jangra Fire">'
    if surround:
        s += f'<path fill="{paper}" d="M66 398H812V770H66Z"/><g transform="{TILT}">{oval(paper, 78)}</g>'
    s += (f'<path fill="none" stroke="{blue}" stroke-width="4" d="M80 412H798V756H80Z"/><path fill="{blue}" d="M100 432H778V737H100Z"/>'
          f'<path fill="{paper}" fill-rule="evenodd" d="{FIRE}"/>'
          f'<g transform="{TILT}">{oval(paper, 72)}{oval(blue, 48)}'
          f'<path fill="none" stroke="{paper}" stroke-width="17" d="{OVAL}"/><path fill="{paper}" fill-rule="evenodd" d="{JANGRA}"/></g></svg>')
    return s

def badge(ink, paper):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 180 1704 682" role="img" aria-label="Jangra">{oval(ink, 48)}'
            f'<path fill="none" stroke="{paper}" stroke-width="17" d="{OVAL}"/><path fill="{paper}" fill-rule="evenodd" d="{JANGRA}"/></svg>')

if __name__ == '__main__':
    (OUT / 'jangra-fire.svg').write_text(logo())
    (OUT / 'jangra-oval-blue.svg').write_text(badge(BLUE, '#fff'))
    (OUT / 'jangra-oval-black.svg').write_text(badge(BLACK, YELLOW))
    (OUT / 'jangra-oval-red.svg').write_text(badge(RED, YELLOW))
    (ROOT / 'Website/assets/js/mark.js').write_text('// Made by tools/logo.py: do not edit.\n' + '\n'.join(
        f'export const {k} = {json.dumps(v)};' for k, v in dict(OVAL=OVAL, JANGRA=JANGRA, FIRE=FIRE).items()) + '\n')
