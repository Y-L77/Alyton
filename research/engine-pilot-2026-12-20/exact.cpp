// Independent small-game generator and common alpha-beta. 9-stride coordinates in all games.
#include <bits/stdc++.h>
using namespace std;
using T=chrono::steady_clock;
constexpr int D=65534,I=65535,M=10000;
int n; string game;
int X(int i){return i%9;} int Y(int i){return i/9;}
string sq(int i){return i<0?"-":string(1,'a'+X(i))+char('1'+Y(i));}
int d(int x,int y){return max(abs(X(x)-X(y)),abs(Y(x)-Y(y)));}
bool nearK[82][82],jump[82][82],trap[81];int delta[82][82];
vector<int> K[81],N[81],rook[81],steps[2][81],valid;
struct S{
 int w,b,r,g,f,t; // attacker king, defender king, rook, neutral, reserve, side (0 attacker); -1 absent
 int id()const{return (((w*81+b)*82+(r+1))*82+(g+1))*4+f*2+t;}
 string name()const{return sq(w)+sq(b)+sq(r)+sq(g);}
};
bool ray(int a,int b,int p,int q){
 if(a<0||!delta[a][b])return false;
 for(int j=a+delta[a][b];j!=b;j+=delta[a][b])if(j==p||j==q)return false;
 return true;
}
bool lit(S s){return s.g<0||(s.r>=0&&(nearK[s.w][s.r]||jump[s.g][s.r]||ray(s.r,s.w,s.b,s.g)));}
bool check(S s){return (s.f||lit(s))&&ray(s.r,s.b,s.w,s.g);}
struct Child{S s;int m,p;};
struct List{int len=0;Child a[48];void add(S q,int m){assert(len<48);a[len++]={q,m,0};}};
bool race;
void gen(S s,List &v){
 if(race){
  // A single rabbit, no pushes, no friendly support. Unique final squares + death.
  int a=s.t?s.b:s.w,b=s.t?s.w:s.b;
  bool seen[81]={};seen[a]=1;int Q[81]={a},z=1,h=0;bool dead=false;
  for(int l=0;l<4;l++){int end=z;while(h<end)for(int j:steps[s.t][Q[h++]]){
   if(j==b||seen[j])continue;seen[j]=1;
   if(trap[j]){if(dead)continue;dead=true;}else Q[z++]=j;
   S q=s;q.t^=1;(s.t?q.b:q.w)=j;v.add(q,a*81+j);
  }}return;
 }
 bool c=lit(s);
 auto push=[&](int a,int j,S q){
  q.t^=1;q.f=q.r>=0&&!lit(q)&&(c||(s.t&&s.f));
  if(!s.t||!check(q))v.add(q,a*81+j);
 };
 if(s.t){
  for(int j:K[s.b])if(j!=s.g&&d(s.w,j)>1){S q=s;q.b=j;if(j==s.r)q.r=-1;push(s.b,j,q);}
 }else{
  for(int j:K[s.w])if(j!=s.g&&j!=s.r&&d(j,s.b)>1){S q=s;q.w=j;push(s.w,j,q);}
  for(int j:rook[s.r])if(j!=s.w&&j!=s.g&&j!=s.b&&ray(s.r,j,s.w,s.b)&&ray(s.r,j,s.g,-1)){S q=s;q.r=j;push(s.r,j,q);}
 }
 if(s.g>=0)for(int j:N[s.g])if(j!=s.w&&j!=s.b&&j!=s.r){S q=s;q.g=j;push(s.g,j,q);}
}
int goal(S s){if(Y(s.w)==7||trap[s.b])return 1;if(Y(s.b)==0||trap[s.w])return -1;return 0;}
int rot_[81],index_[81],tr[8][81];
void init(){
 valid.clear();int ix=0;
 for(int i=0;i<81;i++){
  K[i].clear();N[i].clear();rook[i].clear();steps[0][i].clear();steps[1][i].clear();
  if(X(i)>=n||Y(i)>=n)continue;valid.push_back(i);
  if(X(i)<=Y(i)&&Y(i)<=4)index_[i]=ix++;
  for(int t=7;t>=0;t--){int x=X(i),y=Y(i);if(t&1)x=8-x;if(t&2)y=8-y;if(t&4)swap(x,y);tr[t][i]=x+9*y;if(x<=y&&y<=4)rot_[i]=t;}
  for(int j=0;j<81;j++)if(i!=j&&X(j)<n&&Y(j)<n){
   int x=abs(X(i)-X(j)),y=Y(j)-Y(i);
   if(d(i,j)==1)K[i].push_back(j),nearK[i][j]=true;
   if(x*abs(y)==2)N[i].push_back(j),jump[i][j]=true;
   if(!x||!y)rook[i].push_back(j),delta[i][j]=(j-i)/d(i,j);
   if(x+abs(y)==1){if(y>=0)steps[0][i].push_back(j);if(y<=0)steps[1][i].push_back(j);}
  }
  trap[i]=(X(i)==2||X(i)==5)&&(Y(i)==2||Y(i)==5);
 }
}
vector<unsigned short> tb(15*81*81*81*4);
int idx(S s){return (s.w*81+s.b)*81*2+2*s.r+s.t;}
int probe(S s){
 if(s.r<0)return D;
 if(s.g<0)return tb[idx(s)];
 auto a=tr[rot_[s.w]];return tb[(((index_[a[s.w]]*81+a[s.b])*81+a[s.r])*81+a[s.g])*4+2*s.f+s.t];
}
vector<S> pool[30];
ofstream census("census.csv");
void solve(){
 for(auto &v:pool)v.clear();
 vector<S> states;map<int,int> hist;
 if(game=="A"){
  ifstream f("rook.bin",ios::binary);f.read((char*)tb.data(),tb.size()*2);assert(f);
 }else fill(tb.begin(),tb.end(),I);
 for(int w:valid)for(int b:valid)if(d(w,b)>1)for(int r:valid)if(r!=w&&r!=b)
 for(int g=-1;g<(game=="A"?81:0);g++){
  if(game=="A"&&(g<0||g==w||g==r||g==b))continue;
  S s={w,b,r,g,0,0};bool c=check(s);
  if(g>=0){if(!c){int x=probe(s);assert(x!=I);hist[x]++;if(x<30)pool[x].push_back(s);}continue;}
  if(!c)tb[idx(s)]=D,states.push_back(s);
  s.t=1;tb[idx(s)]=D;states.push_back(s);
 }
 if(game!="A"){
  // Alternating increasing distance layers. A win needs one winning continuation, B loss requires all.
  for(int h=0;h<90;h++){
   int count=0;
   for(S s:states)if(s.t!=(h%2)&&probe(s)==D){
    List v;gen(s,v);bool win=s.t;
    if(!v.len)win=s.t&&check(s);
    else if(!h)continue;
    else for(int i=0;i<v.len;i++){bool ok=probe(v.a[i].s)<D;if(ok!=bool(s.t)){win=ok;break;}}
    if(win)tb[idx(s)]=h,count++;
   }
   if(!count)break;
  }
  for(S s:states){
   List v;gen(s,v);int a=s.t?0:D;
   for(int i=0;i<v.len;i++){int z=probe(v.a[i].s);assert(z!=I);z=min(D,z+1);a=s.t?max(a,z):min(a,z);}
   if(!v.len)a=s.t&&check(s)?0:D;
   assert(a==probe(s));if(!s.t){hist[a]++;if(a<30)pool[a].push_back(s);}
  }
 }
 for(auto [h,c]:hist)census<<game<<","<<h<<","<<c<<"\n";
}
// Exact bounded goal for the two-rabbit race, counting two steps of the same turn as one ply.
bool gold3(S s,int left){
 int result=goal(s);if(result)return result>0;
 List v;gen(s,v);if(!v.len)return s.t;
 if(!left)return false;
 for(int i=0;i<v.len;i++)if(gold3(v.a[i].s,left-1)!=bool(s.t))return !s.t;
 return s.t;
}
void races(){
 for(auto &v:pool)v.clear();
 for(int w:valid)for(int b:valid)if(w!=b){
  S s={w,b,-1,-1,0,0};if(!goal(s)&&!gold3(s,1)&&gold3(s,3))pool[3].push_back(s);
 }
 census<<"R,3,"<<pool[3].size()<<"\n";
}
string note(int m){return m<0?"-":sq(m/81)+sq(m%81);}
int eval(S s,int style){
 int v;
 if(race)v=style?(Y(s.w)+Y(s.b)-7)*65:0;
 else{
  int edge=min({X(s.b),Y(s.b),n-1-X(s.b),n-1-Y(s.b)});
  v=500;
  if(style)v+=-edge*32-10*d(s.w,s.b)+6*nearK[s.w][s.r]+8*check(s)
    -((nearK[s.b][s.r]&&!nearK[s.w][s.r])?190:0);
 }
 return s.t?-v:v;
}
struct Engine{
 int budget,style,depth=0,best=-1,nodes=0,kept=0,score=0,cur=-1,keys[32],cuts=0;double ms;T::time_point start;
 double timer(){return chrono::duration<double,milli>(T::now()-start).count();}
 int search(S s,int a,int b,int l,int h){
  if(nodes==budget||(budget<0&&nodes%32==0&&timer()>=-budget))throw 1;
  nodes++;
  if(race){int r=goal(s);if(r)return (s.t?-r:r)*(M-h);}
  else if(s.r<0)return 0;
  int k=keys[h]=s.id(),num=0;
  for(int i=h-2;i>=0;i-=2)num+=keys[i]==k;
  if(num>=2)return race?M+1:0; // excluded as an illegal successor below
  List v;gen(s,v);
  if(!v.len)return (race||check(s))?h-M:0;
  if(!l){
   if(race&&h>=4){bool ok=false;for(int j=0;j<v.len;j++){
    int c=0;for(int i=h-1;i>=0;i-=2)c+=keys[i]==v.a[j].s.id();
    if(c<2){ok=true;break;}}
    if(!ok)return h-M;
   }
   return eval(s,style);
  }
  for(int i=0;i<v.len;i++){
   Child &c=v.a[i];c.p=!h&&c.m==best?100:(race?(goal(c.s)*(s.t?-1:1))*10:c.s.r<0?10:check(c.s)?5:0);
  }
  int high=-M-2;
  for(int i=0;i<v.len;i++){
   int t=i;for(int j=i+1;j<v.len;j++)if(v.a[j].p>v.a[t].p)t=j;
   swap(v.a[t],v.a[i]);int z=-search(v.a[i].s,-b,-a,l-1,h+1);
   if(z==-M-1)continue;
   if(z>high){high=z;if(!h)cur=v.a[i].m;}
   a=max(a,z);if(a>=b){cuts++;break;}
  }
  return high==-M-2?h-M:high;
 }
 Engine(S s,int level,int limit):budget(limit),style(level){
  start=T::now();List v;gen(s,v);best=v.a[0].m;
  for(int l=1;l<=18;l++){
   try{score=search(s,-2*M,2*M,l,0);kept=nodes;depth=l;best=cur;if(abs(score)>9000)break;}catch(int){break;}
  }ms=timer();
 }
};
struct Case{S s;int h,id;map<int,int> vals;};
int main(){
 ofstream roots("roots.csv"),runs("exact.csv");
 roots<<"game,id,dtm,pos,legal,optimal,win,quiet,values\n";
 runs<<"game,id,dtm,tier,budget,nodes,kept,ms,depth,move,after,optimal,win,score,cuts\n";
 census<<"game,dtm,roots\n";
 for(string name:{"C","N","A","R"}){
  game=name;race=name=="R";n=(name=="C"||race)?8:9;init();
  if(race)races();else solve();
  vector<Case> samples;mt19937 rng(68231+int(name[0]));if(race)rng.seed(77134);
  int id=0;
  for(int h:{3,5,7,9})if(!race||h==3){
   auto &p=pool[h];cerr<<name<<" "<<h<<" pool "<<p.size()<<endl;assert(p.size());
   for(int i=0;i<48;i++){
    S s=p[rng()%p.size()];List v;gen(s,v);map<int,int> vals;int opt=0,win=0;bool quiet=true;string str;
    for(int j=0;j<v.len;j++){
     S q=v.a[j].s;int m=v.a[j].m;int a=race?(gold3(q,2)?3:D):min(D,1+probe(q));
     assert(a>=h);vals[m]=a;opt+=a==h;win+=a<D;str+=note(m)+"="+to_string(a)+" ";
     if(!race&&a==h&&check(q))quiet=false;
    }
    assert(opt);samples.push_back({s,h,id,vals});
    roots<<name<<","<<id++<<","<<h<<","<<s.name()<<","<<v.len<<","<<opt<<","<<win<<","<<(race?-1:int(quiet))<<","<<str<<"\n";
   }
  }
  shuffle(samples.begin(),samples.end(),rng);
  for(auto &c:samples){
   vector<pair<int,int>> jobs;
   for(int l:{0,1})for(int x:{250,2000,16000,64000,-2,-12,-50})jobs.emplace_back(l,x);
   shuffle(jobs.begin(),jobs.end(),rng);
   for(auto [l,x]:jobs){
    Engine z(c.s,l,x);int a=c.vals.at(z.best);
    if(z.score>9000){assert(a==c.h);assert(M-z.score==c.h);}
    runs<<name<<","<<c.id<<","<<c.h<<","<<l<<","<<x<<","<<z.nodes<<","<<z.kept<<","<<z.ms<<","<<z.depth<<","<<note(z.best)<<","<<a<<","<<(a==c.h)<<","<<(a<D)<<","<<z.score<<","<<z.cuts<<"\n";
   }
  }
  runs.flush();roots.flush();census.flush();
 }
}
