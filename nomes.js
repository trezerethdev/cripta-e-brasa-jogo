// Filtro de nomes trazido do MutaLab. O mesmo arquivo roda no aparelho e no servidor. BEGIN name filter
const badInside='caralh,karalh,buceta,busseta,boceta,bocetud,xoxota,xereca,piroca,pirocud,rola grossa,punhet,siriric,putaria,putinha,putona,putao,fdp,filhodaputa,filhadaputa,vadia,vagabund,piranhud,arrombad,foder,fodase,foda se,fudid,fodid,fudendo,fudeu,vaisefuder,vaitomarno,tomarnocu,cuzao,cuzud,cudeburro,bosta,merda,cagalh,viadinho,viadao,boiola,bichona,baitola,sapatona,traveco,retardad,mongoloid,macaconegro,pretofedid,crioulo,nazi,hitler,holocaust,heilh,siegheil,kukluxklan,estupr,pedofil,pedophil,suicid,killyourself,cocaina,maconheir,hentai,porno,pornhub,xvideo,onlyfans,fuck,fucker,motherfuck,shit,bitch,biatch,asshole,arsehole,dickhead,bigdick,smalldick,cocksuck,bigcock,pussy,cunt,whore,slut,blowjob,handjob,cumshot,jizz,dildo,penis,vagina,wanker,bastard,nigg,n1gger,faggot,tranny,retarded,chink,wetback,raghead,paki bash,rapist,terroris,isis is,jihad,mierda,pendej,cabron,chinga,culer,maricon,putita,putamadre,coño,conchatumadre,conchadetumadre,verga dura,gilipoll,joputa,hijodeput,hdp,pelotud,masturb,orgasm,ejacul,sexo,sexy,blyat,suka blyat,pizdec,pizda,хуй,хуе,хуи,пизд,блят,бляд,ебат,ебан,ебал,сука,сучк,пидор,пидар,мудак,гандон,залуп,нигер,гитлер,操你,草泥马,傻逼,傻屄,妈的,他妈,鸡巴,婊子,强奸,法轮,习近平,希特勒,ちんこ,ちんほ,まんこ,うんこ,死ね,しね,セックス,きちかい,くたはれ,씨발,시발,씹,개새끼,병신,지랄,좆,보지,자지,니애미,창녀,히틀러'.replace(/ /g,'').split(',')
// Short words that also live inside innocent names: only blocked when they stand alone.
const badAlone='xxx,cu,cus,cuzinho,pau,paus,pinto,rola,rolas,pica,picas,puta,putas,puto,putos,pqp,vsf,vtnc,tnc,krl,crl,prr,porra,poha,foda,fode,viado,viados,veado,bicha,bixa,corno,otario,babaca,penes,teta,tetas,peito,peitos,bunda,raba,gozo,gozar,gozei,tesao,anal,anus,sex,sexi,macaco,preto,negro,nega,nego,judeu,ass,arse,asses,cum,cock,cocks,dick,dicks,tit,tits,boob,boobs,fag,fags,gay,hoe,hoes,rape,raped,kkk,ss,nig,negra,spic,coon,gook,dyke,homo,kys,fck,fuk,fuc,wtf,stfu,suck,sucks,turd,crap,piss,nude,nudes,coca,crack,droga,drogas,polla,pollas,verga,vergas,culo,culos,joder,pito,puta,marica,zorra,cono,concha,pija,puto,hoer,fick,arsch,bite,pute,cazzo,blya,huy,hui,xuy,xui,suka,бля,жид,хер,死,屌,逼,肏,くそ,あほ,はか'.split(',')
const reservedNames='admin,administrador,administrator,moderador,moderator,mod,staff,suporte,support,soporte,oficial,official,sistema,system,google,googleplay,supabase,mutalab,criptaebrasa,therift,theriftcompany,riftcompany,dev,developer,desenvolvedor'.split(',')
const innocent='therapist,scunthorpe,[irkm]shita?,ignazi,nazim,computa,reputa,disputa,deputad,imputa,amputa,putas?akwa,cocktail,peacock,hancock,hitchcock,dickens,dickson,nazire,nazir,nazig,nazik,essex,sussex,middlesex,shitake,shiitake,matsushita,yamashita,takeshita,morishita,kinoshita,snigger,niggard,sukamoto,pussycat,pennis,merdan,bostan'.split(',')
const lookalike={а:'a',в:'b',с:'c',е:'e',ё:'e',н:'h',к:'k',м:'m',о:'o',р:'p',т:'t',у:'y',х:'x',і:'i',ј:'j',ѕ:'s',α:'a',β:'b',ε:'e',η:'n',ι:'i',κ:'k',ν:'v',ο:'o',ρ:'p',τ:'t',υ:'u',χ:'x'}
const repeated=w=>Array.from(w).map(ch=>ch+'+').join('')
const badInsideRule=new RegExp(badInside.map(repeated).join('|'),'u')
const badAloneRule=new RegExp('^(?:'+badAlone.map(repeated).join('|')+')$','u')
const reservedRule=new RegExp('^(?:'+reservedNames.join('|')+')$')
const innocentRule=new RegExp(innocent.join('|'),'g')
// '' when the name is fine, 'format' when it cannot be a name, 'blocked' when it is not allowed.
function nameProblem(name){
 if(typeof name!=='string'||name!==name.normalize('NFC')||!/^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u.test(name))return 'format'
 const size=Array.from(name).length
 if(size<2||size>12||!/\p{L}/u.test(name)||/\d{6}/.test(name))return 'format'
 const plain=v=>v.normalize('NFKD').replace(/[\u0300-\u036f\u3099\u309a]/g,'').normalize('NFC').toLowerCase()
 const latin=v=>/[a-z]/.test(v)||/^[^a-z]*$/.test(v)?Array.from(v,ch=>lookalike[ch]||ch).join(''):v
 const digits=(v,one)=>v.replace(/[0134579826]/g,d=>({0:'o',1:one,3:'e',4:'a',5:'s',7:'t',9:'g',8:'b',2:'z',6:'g'})[d])
 const parts=[name,...name.split(/[_-]+/),...name.replace(/(\p{Ll})(\p{Lu})/gu,'$1 $2').split(/[ _-]+/)]
 for(const part of parts){
  const base=plain(part).replace(/[_-]/g,''),bare=base.replace(/^\d+|\d+$/g,'')
  for(const form of new Set([base,bare,digits(base,'i'),digits(base,'l'),digits(base,'u'),digits(bare,'i'),digits(bare,'l'),latin(base),digits(latin(base),'i')])){
   if(!form)continue
   if(badAloneRule.test(form)||reservedRule.test(form))return 'blocked'
   if(part===name&&badInsideRule.test(form.replace(innocentRule,' ')))return 'blocked'
  }
 }
 return ''
}
// END name filter
