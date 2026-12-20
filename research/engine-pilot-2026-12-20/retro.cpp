// Golden Knight 0.3. One White man in addition to kings and the neutral.
// Index layout [White king orbit representative, Black king, man, neutral, reserve, side].
#include <bits/stdc++.h>
using namespace std;
constexpr int L=81,D=65534,INV=65535,Z=15*81*81*81*4;
int tr[8][81],rot[81],idx[81],wk[15],weight[81],nr=0,step_[81][81];bool near_[81][81],jn[81][81];
int X(int i){return i%9;}int Y(int i){return i/9;}
string sq(int i){return string(1,'a'+X(i))+char(49+Y(i));}
vector<int> ks[81],ns[81],dest[81];bool threat[81][81];
int kind;bool fat,lit,canSwap;
struct State{int w,k,a,g,f,s;};
void init(){
 for(int i=0;i<81;i++){
  int x=X(i),y=Y(i);
  if(x<=y&&y<=4){idx[i]=nr;wk[nr++]=i;weight[i]=(x==4?1:x==y||y==4?4:8);}
  for(int t=0;t<8;t++){int a=t&1?8-x:x,b=t&2?8-y:y;if(t&4)swap(a,b);tr[t][i]=a+9*b;}
  for(int t=0;t<8;t++){int r=tr[t][i];if(X(r)<=Y(r)&&Y(r)<=4){rot[i]=t;break;}}
  for(int j=0;j<81;j++)if(i!=j){
   int u=abs(x-X(j)),v=abs(y-Y(j)),d=max(u,v);
   if(d==1){ks[i].push_back(j);near_[i][j]=true;}
   if(u*v==2){ns[i].push_back(j);jn[i][j]=true;}
   if(!u||!v||u==v)step_[i][j]=(j-i)/d;
   if(kind==7?u*v==2:kind==4?!u||!v:(!u||!v)?d<=3:u==v&&d<=2){
    threat[i][j]=true;dest[i].push_back(j);
   }
  }
 }
}
bool sees(int a,int x,int b,int g){
 if(!threat[a][x])return false;
 if(kind==7)return true;
 for(int z=a+step_[a][x];z!=x;z+=step_[a][x])if(z==b||z==g)return false;
 return true;
}
bool conn(int w,int k,int a,int g){return (lit&&jn[g][a])||near_[w][a]||sees(a,w,k,g);}
int id(int w,int k,int a,int g,int f,int s){
 int r=rot[w];return ((((idx[tr[r][w]]*81+tr[r][k])*81+tr[r][a])*81+tr[r][g])*2+f)*2+s;
}
State dec(int z){int s=z%2;z/=2;int f=z%2;z/=2;int g=z%81;z/=81;int a=z%81;z/=81;return {wk[z/81],z%81,a,g,f,s};}
vector<unsigned short>d(Z,INV);
vector<unsigned char>left_(Z);
vector<vector<int>> level(1024);
template<class Fn> void kids(State u,Fn emit){
 auto [w,k,a,g,f,s]=u;bool c=conn(w,k,a,g);
 if(s){
  auto child=[&](int b,int h){
   bool v=conn(w,b,a,h),ff=fat&&!v&&(c||f);
   if(!(v||ff)||!sees(a,b,w,h))emit(id(w,b,a,h,ff,0));
  };
  for(int j:ks[k])if(j!=w&&!near_[w][j]&&j!=g){if(j==a)emit(-1);else child(j,g);}
  for(int j:ns[g])if(j!=w&&j!=a&&j!=k)child(k,j);
 }else{
  auto child=[&](int v,int x,int h){emit(id(v,k,x,h,fat&&c&&!conn(v,k,x,h),1));};
  for(int j:ks[w])if(j!=k&&!near_[k][j]&&j!=g&&j!=a)child(j,a,g);
  for(int j:dest[a])if(j!=k&&j!=g&&j!=w&&sees(a,j,w,g)){
   if(kind!=7){bool block=false;for(int z=a+step_[a][j];z!=j;z+=step_[a][j])if(z==k)block=true;if(block)continue;}
   child(w,j,g);
  }
  for(int j:ns[g])if(j!=w&&j!=a&&j!=k)child(w,a,j);
  if(kind==7&&canSwap&&near_[k][a])child(w,g,a);
 }
}
// A settled B-to-move win may certify a White predecessor via any edge.
// A settled W-to-move win removes one Black escape per predecessor action.
// Black never moves the symmetry anchor. White predecessors are canonicalized.
void propagate(State u,int h){
 auto [w,k,a,g,f,s]=u;bool nc=conn(w,k,a,g);
 auto pred=[&](int v,int b,int x,int r){
  bool pc=conn(v,b,x,r);
  for(int pf=0;pf<=int(fat&&!pc);pf++){
   if(f!=int(fat&&!nc&&(pc||(!s&&pf))))continue;
   int y=id(v,b,x,r,pf,1-s);
   if(d[y]!=D)continue;
   if(s||--left_[y]==0){d[y]=h+1;level.at(h+1).push_back(y);}
  }
 };
 if(!s){
  for(int j:ks[k])if(j!=w&&j!=g&&j!=a&&!near_[w][j])pred(w,j,a,g);
 }else{
  for(int j:ks[w])if(j!=k&&j!=a&&j!=g&&!near_[k][j]){
   // When the anchor changes, every orientation of the predecessor stabilizer matters.
   for(int r=0;r<8;r++){int v=tr[r][j];if(X(v)<=Y(v)&&Y(v)<=4)pred(v,tr[r][k],tr[r][a],tr[r][g]);}
  }
  for(int j:dest[a])if(j!=k&&j!=g&&j!=w&&sees(a,j,w,g)){
   if(kind!=7){bool block=false;for(int z=a+step_[a][j];z!=j;z+=step_[a][j])if(z==k)block=true;if(block)continue;}
   pred(w,k,j,g);
  }
  if(kind==7&&canSwap&&near_[k][g])pred(w,k,g,a);
 }
 for(int j:ns[g])if(j!=w&&j!=a&&j!=k)pred(w,k,a,j);
}
int main(int argc,char**argv){
 assert(argc>=6);string label=argv[1];kind=atoi(argv[2]);fat=atoi(argv[3]);lit=atoi(argv[4]);canSwap=atoi(argv[5]);init();
 for(int z=0;z<Z;z+=4){
  auto [w,k,a,g,f,s]=dec(z);
  if(w==k||w==a||w==g||a==k||a==g||k==g||near_[w][k])continue;
  bool c=conn(w,k,a,g),attack=sees(a,k,w,g);
  for(int t=0;t<=int(fat&&!c);t++){
   int y=z+t*2;bool check=(c||t)&&attack;
   if(!check)d[y]=D;
   ++y;d[y]=D;kids(dec(y),[&](int){left_[y]++;});
   if(check&&!left_[y]){d[y]=0;level[0].push_back(y);}
  }
 }
 for(int h=0;h<1023;h++){
  if(level[h].empty())break;
  for(int z:level[h])propagate(dec(z),h);
  vector<int>().swap(level[h]);
 }
 long long counts[2][2][6]={},twins[2][4]={};int mx[2][2]={{-1,-1},{-1,-1}},ex[2][2]={};
 map<tuple<int,int,int>,long long>hist;
 ofstream t(label+"_pairs.csv");t<<"w,k,man,g,side,empty,charged,weight\n";int display[2]={};
 for(int z=0;z<Z;z++)if(d[z]!=INV){
  State v=dec(z);auto [w,k,a,g,f,s]=v;
  int val=s?0:D,n=0;
  kids(v,[&](int y){assert(y<0||d[y]!=INV);int u=y<0?D:min(D,d[y]+1);val=s?max(val,u):min(val,u);n++;});
  if(!n)val=s&&(conn(w,k,a,g)||f)&&sees(a,k,w,g)?0:D;
  if(val!=d[z]){cerr<<"Bellman "<<label<<" "<<z<<" "<<val<<" "<<d[z]<<endl;return 2;}
  int wt=weight[w];auto &c=counts[f][s];c[0]+=wt;c[1]+=wt*(val<D);c[2]+=wt*(val<=160);c[3]+=wt*(val==0);c[4]+=wt*(!n&&val==D);c[5]+=wt*(val==1);
  if(val<D&&val>mx[f][s]){mx[f][s]=val;ex[f][s]=z;}
  hist[{s,f,val}]+=wt;
  if(!f&&d[z+2]!=INV){
   int v=d[z+2];twins[s][0]+=wt;twins[s][1]+=wt*(v!=val);twins[s][2]+=wt*((v<=160)!=(val<=160));twins[s][3]+=wt*((v==0)!=(val==0));
   if((v<=160)!=(val<=160)&&display[s]++<60)t<<sq(w)<<","<<sq(k)<<","<<sq(a)<<","<<sq(g)<<","<<s<<","<<val<<","<<v<<","<<wt<<"\n";
  }
 }
 ofstream out(label+".csv");out<<"side,reserve,dtm,count\n";for(auto [key,v]:hist){auto [s,f,h]=key;out<<s<<","<<f<<","<<h<<","<<v<<"\n";}
 for(int f=0;f<=fat;f++)for(int s=0;s<2;s++){
  cout<<label<<","<<f<<","<<s;for(auto x:counts[f][s])cout<<","<<x;
  auto [w,k,a,g,rr,ss]=dec(ex[f][s]);cout<<","<<mx[f][s]<<","<<sq(w)<<sq(k)<<sq(a)<<sq(g);for(auto x:twins[s])cout<<","<<(f?0:x);cout<<endl;
 }
 if(argc>6){ofstream f(label+".bin",ios::binary);f.write((char*)d.data(),d.size()*2);}
}
