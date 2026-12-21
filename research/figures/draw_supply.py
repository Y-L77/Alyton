import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, FancyArrowPatch
from matplotlib.lines import Line2D
from pathlib import Path
pos={'b2':'K','b4':'R','d2':'R','d6':'P','e7':'P','f6':'P','g5':'P','f4':'P','i9':'k','a9':'G'}
pawnset={'d6','e7','f6','g5','f4'}
connections=[('b2','b4'),('b2','d2'),('b4','f4'),('d2','d6'),('d6','e7'),('e7','f6'),('f6','g5'),('g5','f4')]
blocked={('b4','f4'),('d2','d6')}
def xy(s):return ord(s[0])-ord('a')+.5,int(s[1])-.5
blue='#263e53'; green='#187a5d'; amber='#b57922'; red='#b64040'
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10})
fig, axs=plt.subplots(1,2,figsize=(10,5.5),layout='constrained')
for after,ax in enumerate(axs):
    ax.set_xlim(-.34,9.05);ax.set_ylim(-.42,9.05);ax.set_aspect('equal');ax.axis('off')
    for x in range(9):
        for y in range(9):
            ax.add_patch(Rectangle((x,y),1,1,facecolor=('#f2eee1' if (x+y)%2 else '#c7d2cd'),edgecolor='none'))
    ax.add_patch(Rectangle((0,0),9,9,fill=False,ec=blue,lw=1))
    for x in range(9):ax.text(x+.5,-.2,chr(97+x),ha='center',va='center',color=blue,fontsize=9)
    for y in range(9):ax.text(-.2,y+.5,str(y+1),ha='center',va='center',color=blue,fontsize=9)
    for a,b in connections:
        X,Y=zip(xy(a),xy(b))
        if after and (a,b) in blocked:
            ax.plot(X,Y,ls='--',lw=2.3,color=red,zorder=2,alpha=.9)
        else:
            ax.plot(X,Y,lw=2.7,color=amber if after and a in pawnset and b in pawnset else green,zorder=2,alpha=.95,solid_capstyle='round')
    if after:
        x,y=xy('d4'); ax.add_patch(Rectangle((x-.48,y-.48),.96,.96,fill=False,ec=red,lw=2.5,zorder=2))
        ax.add_patch(FancyArrowPatch(xy('f5'),xy('d4'),arrowstyle='-|>',mutation_scale=15, connectionstyle='arc3,rad=.25',color=red,linewidth=1.8,alpha=.8,zorder=3,shrinkB=15))
    pieces=dict(pos);pieces['d4' if after else 'f5']='n'
    for s,p in pieces.items():
        x,y=xy(s)
        fc='#fffdf7' if p.isupper() and p!='G' else ( '#d7b45d' if p=='G' else '#263e53')
        ec=amber if after and s in pawnset else (green if p.isupper() and p!='G' else blue)
        ax.add_patch(Circle((x,y),.31,fc=fc,ec=ec,lw=2.0,zorder=4))
        ax.text(x,y,p.upper() if p!='G' else 'Au',ha='center',va='center',fontsize=12,fontweight='bold',color=blue if fc!='#263e53' else 'white',zorder=5)
    ax.set_title(['Before: two supply channels','After: Nf5–d4 cuts both channels'][after],fontweight='bold',color=blue,pad=7)
fig.legend(handles=[Line2D([0],[0],lw=2.7,color=green,label='True supply links'),Line2D([0],[0],lw=2.7,color=amber,label='Disconnected component (temporary reserve)'),Line2D([0],[0],lw=2.2,ls='--',color=red,label='Blocked channels')],loc='outside lower center',ncol=3,frameon=False,fontsize=9)
fig.savefig(Path(__file__).with_name('supply-disruption.png'),dpi=180,facecolor='white',bbox_inches='tight',pad_inches=.13)
