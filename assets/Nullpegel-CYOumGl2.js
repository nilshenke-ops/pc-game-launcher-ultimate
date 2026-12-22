var Od=Object.defineProperty;var Bd=(s,e,t)=>e in s?Od(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t;var P=(s,e,t)=>Bd(s,typeof e!="symbol"?e+"":e,t);import{b_ as Gd,j as E}from"./ui-DZI6k01J.js";import{u as Hd,r as ke,b as Vd}from"./react-D2PyqelH.js";/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Dl="188",Wd=0,Rc=1,Xd=2,rr=1,qd=2,Qs=3,Hi=0,Jt=1,rn=2,ki=0,Oi=1,Ei=2,Cc=3,Pc=4,jd=5,Ms=100,Yd=101,$d=102,Kd=103,Zd=104,Jd=200,Qd=201,ef=202,tf=203,yu=204,Su=205,nf=206,sf=207,rf=208,af=209,of=210,lf=211,cf=212,hf=213,uf=214,ko=0,Oo=1,Bo=2,cr=3,Go=4,Ho=5,Vo=6,Wo=7,Ul=0,df=1,ff=2,li=0,zl=1,Fl=2,kl=3,Is=4,Ol=5,Bl=6,Gl=7,bu=300,Ai=301,Vi=302,ua=303,da=304,hr=1e3,ri=1001,Xo=1002,Ot=1003,Za=1004,Nc=1005,un=1006,pf=1007,ws=1008,bn=1009,wu=1010,Eu=1011,ur=1012,Hl=1013,Yn=1014,wn=1015,fn=1016,Vl=1017,Wl=1018,Es=1020,Tu=35902,Au=35899,Ru=1021,Cu=1022,jn=1023,hi=1026,ti=1027,Ha=1028,Xl=1029,Wi=1030,ql=1031,jl=1033,fa=33776,pa=33777,ma=33778,ga=33779,qo=35840,jo=35841,Yo=35842,$o=35843,Ko=36196,Zo=37492,Jo=37496,Qo=37488,el=37489,Ea=37490,tl=37491,nl=37808,il=37809,sl=37810,rl=37811,al=37812,ol=37813,ll=37814,cl=37815,hl=37816,ul=37817,dl=37818,fl=37819,pl=37820,ml=37821,gl=36492,xl=36494,vl=36495,_l=36283,Ml=36284,Ta=36285,yl=36286,mf=3200,Aa=0,gf=1,ni="",Bt="srgb",Ra="srgb-linear",Ca="linear",wt="srgb",Ja=7680,xf=519,vf=512,_f=513,Mf=514,Pu=515,yf=516,Sf=517,Nu=518,Lu=519,Iu=35044,Lc="300 es",Bn=2e3,dr=2001;function bf(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function Pa(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function wf(){const s=Pa("canvas");return s.style.display="block",s}const Ic={};function Na(...s){const e="THREE."+s.shift();console.log(e,...s)}function Du(s){const e=s[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=s[1];t&&t.isStackTrace?s[0]+=" "+t.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function $e(...s){s=Du(s);const e="THREE."+s.shift();{const t=s[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...s)}}function vt(...s){s=Du(s);const e="THREE."+s.shift();{const t=s[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...s)}}function ai(...s){const e=s.join(" ");e in Ic||(Ic[e]=!0,$e(...s))}function Ef(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const Tf={[ko]:ko,[Bo]:Vo,[Go]:Go,[cr]:Ho,[Oo]:Oo,[Vo]:Bo,[Wo]:Wo,[Ho]:cr};class Yi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const i=n[e];if(i!==void 0){const r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,e);e.target=null}}}const tn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Qa=Math.PI/180,Sl=180/Math.PI;function Ri(){const s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(tn[s&255]+tn[s>>8&255]+tn[s>>16&255]+tn[s>>24&255]+"-"+tn[e&255]+tn[e>>8&255]+"-"+tn[e>>16&15|64]+tn[e>>24&255]+"-"+tn[t&63|128]+tn[t>>8&255]+"-"+tn[t>>16&255]+tn[t>>24&255]+tn[n&255]+tn[n>>8&255]+tn[n>>16&255]+tn[n>>24&255]).toLowerCase()}function at(s,e,t){return Math.max(e,Math.min(t,s))}function Af(s,e){return(s%e+e)%e}function eo(s,e,t){return(1-t)*s+t*e}function bl(s){return Math.pow(2,Math.floor(Math.log2(s)))}function Va(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Uu(s,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return s;const t=Va(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/t,-1)}function zu(s,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return s;const t=Va(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*t)}const fc=class fc{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(at(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(at(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*i+e.x,this.y=r*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};fc.prototype.isVector2=!0;let ie=fc;class $i{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,a,o){let c=n[i+0],l=n[i+1],h=n[i+2],d=n[i+3],u=r[a+0],f=r[a+1],p=r[a+2],x=r[a+3];if(d!==x||c!==u||l!==f||h!==p){let m=c*u+l*f+h*p+d*x;m<0&&(u=-u,f=-f,p=-p,x=-x,m=-m);let g=1-o;if(m<.9995){const M=Math.acos(m),w=Math.sin(M);g=Math.sin(g*M)/w,o=Math.sin(o*M)/w,c=c*g+u*o,l=l*g+f*o,h=h*g+p*o,d=d*g+x*o}else{c=c*g+u*o,l=l*g+f*o,h=h*g+p*o,d=d*g+x*o;const M=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=M,l*=M,h*=M,d*=M}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,i,r,a){const o=n[i],c=n[i+1],l=n[i+2],h=n[i+3],d=r[a],u=r[a+1],f=r[a+2],p=r[a+3];return e[t]=o*p+h*d+c*f-l*u,e[t+1]=c*p+h*u+l*d-o*f,e[t+2]=l*p+h*f+o*u-c*d,e[t+3]=h*p-o*d-c*u-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(i/2),d=o(r/2),u=c(n/2),f=c(i/2),p=c(r/2);switch(a){case"XYZ":this._x=u*h*d+l*f*p,this._y=l*f*d-u*h*p,this._z=l*h*p+u*f*d,this._w=l*h*d-u*f*p;break;case"YXZ":this._x=u*h*d+l*f*p,this._y=l*f*d-u*h*p,this._z=l*h*p-u*f*d,this._w=l*h*d+u*f*p;break;case"ZXY":this._x=u*h*d-l*f*p,this._y=l*f*d+u*h*p,this._z=l*h*p+u*f*d,this._w=l*h*d-u*f*p;break;case"ZYX":this._x=u*h*d-l*f*p,this._y=l*f*d+u*h*p,this._z=l*h*p-u*f*d,this._w=l*h*d+u*f*p;break;case"YZX":this._x=u*h*d+l*f*p,this._y=l*f*d+u*h*p,this._z=l*h*p-u*f*d,this._w=l*h*d-u*f*p;break;case"XZY":this._x=u*h*d-l*f*p,this._y=l*f*d-u*h*p,this._z=l*h*p+u*f*d,this._w=l*h*d+u*f*p;break;default:$e("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(a-i)*f}else if(n>o&&n>d){const f=2*Math.sqrt(1+n-o-d);this._w=(h-c)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+l)/f}else if(o>d){const f=2*Math.sqrt(1+o-n-d);this._w=(r-l)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(c+h)/f}else{const f=2*Math.sqrt(1+d-n-o);this._w=(a-i)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(at(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+i*l-r*c,this._y=i*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-i*o,this._w=a*h-n*o-i*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,i=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){const l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+n*t,this._y=this._y*c+i*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+i*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const pc=class pc{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Dc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Dc.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*i-o*n),h=2*(o*t-r*i),d=2*(r*n-a*t);return this.x=t+c*l+a*d-o*h,this.y=n+c*h+o*l-r*d,this.z=i+c*d+r*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this.z=at(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this.z=at(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(at(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=i*c-r*o,this.y=r*a-n*c,this.z=n*o-i*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return to.copy(this).projectOnVector(e),this.sub(to)}reflect(e){return this.sub(to.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(at(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};pc.prototype.isVector3=!0;let k=pc;const to=new k,Dc=new $i,mc=class mc{constructor(e,t,n,i,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,c,l)}set(e,t,n,i,r,a,o,c,l){const h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],f=n[5],p=n[8],x=i[0],m=i[3],g=i[6],M=i[1],w=i[4],_=i[7],y=i[2],b=i[5],v=i[8];return r[0]=a*x+o*M+c*y,r[3]=a*m+o*w+c*b,r[6]=a*g+o*_+c*v,r[1]=l*x+h*M+d*y,r[4]=l*m+h*w+d*b,r[7]=l*g+h*_+d*v,r[2]=u*x+f*M+p*y,r[5]=u*m+f*w+p*b,r[8]=u*g+f*_+p*v,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*r*h+n*o*c+i*r*l-i*a*c}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=h*a-o*l,u=o*c-h*r,f=l*r-a*c,p=t*d+n*u+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/p;return e[0]=d*x,e[1]=(i*l-h*n)*x,e[2]=(o*n-i*a)*x,e[3]=u*x,e[4]=(h*t-i*c)*x,e[5]=(i*r-o*t)*x,e[6]=f*x,e[7]=(n*c-l*t)*x,e[8]=(a*t-n*r)*x,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,a,o){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-i*l,i*c,-i*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return ai("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(no.makeScale(e,t)),this}rotate(e){return ai("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(no.makeRotation(-e)),this}translate(e,t){return ai("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(no.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};mc.prototype.isMatrix3=!0;let Ze=mc;const no=new Ze,Uc=new Ze().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),zc=new Ze().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Rf(){const s={enabled:!0,workingColorSpace:Ra,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===wt&&(i.r=ci(i.r),i.g=ci(i.g),i.b=ci(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===wt&&(i.r=Ss(i.r),i.g=Ss(i.g),i.b=Ss(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ni?Ca:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Ra]:{primaries:e,whitePoint:n,transfer:Ca,toXYZ:Uc,fromXYZ:zc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Bt},outputColorSpaceConfig:{drawingBufferColorSpace:Bt}},[Bt]:{primaries:e,whitePoint:n,transfer:wt,toXYZ:Uc,fromXYZ:zc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Bt}}}),s}const ft=Rf();function ci(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ss(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Qi;class Cf{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Qi===void 0&&(Qi=Pa("canvas")),Qi.width=e.width,Qi.height=e.height;const i=Qi.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Qi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Pa("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=ci(r[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ci(t[n]/255)*255):t[n]=ci(t[n]);return{data:t,width:e.width,height:e.height}}else return $e("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Pf=0;class Yl{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Pf++}),this.uuid=Ri(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(io(i[a].image)):r.push(io(i[a]))}else r=io(i);n.url=r}return t||(e.images[this.uuid]=n),n}}function io(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Cf.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:($e("Texture: Unable to serialize Texture."),{})}let Nf=0;const so=new k;class an extends Yi{constructor(e=an.DEFAULT_IMAGE,t=an.DEFAULT_MAPPING,n=ri,i=ri,r=un,a=ws,o=jn,c=bn,l=an.DEFAULT_ANISOTROPY,h=ni){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Nf++}),this.uuid=Ri(),this.name="",this.source=new Yl(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new ie(0,0),this.repeat=new ie(1,1),this.center=new ie(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ze,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(so).x}get height(){return this.source.getSize(so).y}get depth(){return this.source.getSize(so).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){$e(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){$e(`Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==bu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case hr:e.x=e.x-Math.floor(e.x);break;case ri:e.x=e.x<0?0:1;break;case Xo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case hr:e.y=e.y-Math.floor(e.y);break;case ri:e.y=e.y<0?0:1;break;case Xo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}an.DEFAULT_IMAGE=null;an.DEFAULT_MAPPING=bu;an.DEFAULT_ANISOTROPY=1;const gc=class gc{constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=at(e.w,-1,1);this.w=2*Math.acos(t);const n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r;const c=e.elements,l=c[0],h=c[4],d=c[8],u=c[1],f=c[5],p=c[9],x=c[2],m=c[6],g=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+x)<.1&&Math.abs(p+m)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const w=(l+1)/2,_=(f+1)/2,y=(g+1)/2,b=(h+u)/4,v=(d+x)/4,S=(p+m)/4;return w>_&&w>y?w<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(w),i=b/n,r=v/n):_>y?_<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(_),n=b/i,r=S/i):y<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(y),n=v/r,i=S/r),this.set(n,i,r,t),this}let M=Math.sqrt((m-p)*(m-p)+(d-x)*(d-x)+(u-h)*(u-h));return Math.abs(M)<.001&&(M=1),this.x=(m-p)/M,this.y=(d-x)/M,this.z=(u-h)/M,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this.z=at(this.z,e.z,t.z),this.w=at(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this.z=at(this.z,e,t),this.w=at(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(at(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};gc.prototype.isVector4=!0;let Dt=gc;class Lf extends Yi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:un,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Dt(0,0,e,t),this.scissorTest=!1,this.viewport=new Dt(0,0,e,t),this.textures=[];const i=n.count;for(let r=0;r<i;r++)this.textures[r]=new an({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:un,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){const o=this.textures[r],c=o.images?o.images[0]:o.image;c.width=e,c.height=t,c.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}const i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=e,i.image.height=t,i.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const i=Object.assign({},e.textures[t].image);this.textures[t].source=new Yl(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class pn extends Lf{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Fu extends an{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Ot,this.minFilter=Ot,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class If extends an{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Ot,this.minFilter=Ot,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Ga=class Ga{constructor(e,t,n,i,r,a,o,c,l,h,d,u,f,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,c,l,h,d,u,f,p,x,m)}set(e,t,n,i,r,a,o,c,l,h,d,u,f,p,x,m){const g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=i,g[1]=r,g[5]=a,g[9]=o,g[13]=c,g[2]=l,g[6]=h,g[10]=d,g[14]=u,g[3]=f,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ga().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,i=1/es.setFromMatrixColumn(e,0).length(),r=1/es.setFromMatrixColumn(e,1).length(),a=1/es.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,i=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){const u=a*h,f=a*d,p=o*h,x=o*d;t[0]=c*h,t[4]=-c*d,t[8]=l,t[1]=f+p*l,t[5]=u-x*l,t[9]=-o*c,t[2]=x-u*l,t[6]=p+f*l,t[10]=a*c}else if(e.order==="YXZ"){const u=c*h,f=c*d,p=l*h,x=l*d;t[0]=u+x*o,t[4]=p*o-f,t[8]=a*l,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=f*o-p,t[6]=x+u*o,t[10]=a*c}else if(e.order==="ZXY"){const u=c*h,f=c*d,p=l*h,x=l*d;t[0]=u-x*o,t[4]=-a*d,t[8]=p+f*o,t[1]=f+p*o,t[5]=a*h,t[9]=x-u*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){const u=a*h,f=a*d,p=o*h,x=o*d;t[0]=c*h,t[4]=p*l-f,t[8]=u*l+x,t[1]=c*d,t[5]=x*l+u,t[9]=f*l-p,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){const u=a*c,f=a*l,p=o*c,x=o*l;t[0]=c*h,t[4]=x-u*d,t[8]=p*d+f,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=f*d+p,t[10]=u-x*d}else if(e.order==="XZY"){const u=a*c,f=a*l,p=o*c,x=o*l;t[0]=c*h,t[4]=-d,t[8]=l*h,t[1]=u*d+x,t[5]=a*h,t[9]=f*d-p,t[2]=p*d-f,t[6]=o*h,t[10]=x*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Df,e,Uf)}lookAt(e,t,n){const i=this.elements;return _n.subVectors(e,t),_n.lengthSq()===0&&(_n.z=1),_n.normalize(),gi.crossVectors(n,_n),gi.lengthSq()===0&&(Math.abs(n.z)===1?_n.x+=1e-4:_n.z+=1e-4,_n.normalize(),gi.crossVectors(n,_n)),gi.normalize(),wr.crossVectors(_n,gi),i[0]=gi.x,i[4]=wr.x,i[8]=_n.x,i[1]=gi.y,i[5]=wr.y,i[9]=_n.y,i[2]=gi.z,i[6]=wr.z,i[10]=_n.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],f=n[13],p=n[2],x=n[6],m=n[10],g=n[14],M=n[3],w=n[7],_=n[11],y=n[15],b=i[0],v=i[4],S=i[8],I=i[12],C=i[1],D=i[5],U=i[9],T=i[13],N=i[2],F=i[6],H=i[10],V=i[14],Q=i[3],j=i[7],J=i[11],ue=i[15];return r[0]=a*b+o*C+c*N+l*Q,r[4]=a*v+o*D+c*F+l*j,r[8]=a*S+o*U+c*H+l*J,r[12]=a*I+o*T+c*V+l*ue,r[1]=h*b+d*C+u*N+f*Q,r[5]=h*v+d*D+u*F+f*j,r[9]=h*S+d*U+u*H+f*J,r[13]=h*I+d*T+u*V+f*ue,r[2]=p*b+x*C+m*N+g*Q,r[6]=p*v+x*D+m*F+g*j,r[10]=p*S+x*U+m*H+g*J,r[14]=p*I+x*T+m*V+g*ue,r[3]=M*b+w*C+_*N+y*Q,r[7]=M*v+w*D+_*F+y*j,r[11]=M*S+w*U+_*H+y*J,r[15]=M*I+w*T+_*V+y*ue,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],d=e[6],u=e[10],f=e[14],p=e[3],x=e[7],m=e[11],g=e[15],M=c*f-l*u,w=o*f-l*d,_=o*u-c*d,y=a*f-l*h,b=a*u-c*h,v=a*d-o*h;return t*(x*M-m*w+g*_)-n*(p*M-m*y+g*b)+i*(p*w-x*y+g*v)-r*(p*_-x*b+m*v)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],i=e[8],r=e[1],a=e[5],o=e[9],c=e[2],l=e[6],h=e[10];return t*(a*h-o*l)-n*(r*h-o*c)+i*(r*l-a*c)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],d=e[9],u=e[10],f=e[11],p=e[12],x=e[13],m=e[14],g=e[15],M=t*o-n*a,w=t*c-i*a,_=t*l-r*a,y=n*c-i*o,b=n*l-r*o,v=i*l-r*c,S=h*x-d*p,I=h*m-u*p,C=h*g-f*p,D=d*m-u*x,U=d*g-f*x,T=u*g-f*m,N=M*T-w*U+_*D+y*C-b*I+v*S;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const F=1/N;return e[0]=(o*T-c*U+l*D)*F,e[1]=(i*U-n*T-r*D)*F,e[2]=(x*v-m*b+g*y)*F,e[3]=(u*b-d*v-f*y)*F,e[4]=(c*C-a*T-l*I)*F,e[5]=(t*T-i*C+r*I)*F,e[6]=(m*_-p*v-g*w)*F,e[7]=(h*v-u*_+f*w)*F,e[8]=(a*U-o*C+l*S)*F,e[9]=(n*C-t*U-r*S)*F,e[10]=(p*b-x*_+g*M)*F,e[11]=(d*_-h*b-f*M)*F,e[12]=(o*I-a*D-c*S)*F,e[13]=(t*D-n*I+i*S)*F,e[14]=(x*w-p*y-m*M)*F,e[15]=(h*y-d*w+u*M)*F,this}scale(e){const t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),i=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-i*c,l*c+i*o,0,l*o+i*c,h*o+n,h*c-i*a,0,l*c-i*o,h*c+i*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,a){return this.set(1,n,r,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){const i=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,h=a+a,d=o+o,u=r*l,f=r*h,p=r*d,x=a*h,m=a*d,g=o*d,M=c*l,w=c*h,_=c*d,y=n.x,b=n.y,v=n.z;return i[0]=(1-(x+g))*y,i[1]=(f+_)*y,i[2]=(p-w)*y,i[3]=0,i[4]=(f-_)*b,i[5]=(1-(u+g))*b,i[6]=(m+M)*b,i[7]=0,i[8]=(p+w)*v,i[9]=(m-M)*v,i[10]=(1-(u+x))*v,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){const i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=es.set(i[0],i[1],i[2]).length();const o=es.set(i[4],i[5],i[6]).length(),c=es.set(i[8],i[9],i[10]).length();r<0&&(a=-a),Ln.copy(this);const l=1/a,h=1/o,d=1/c;return Ln.elements[0]*=l,Ln.elements[1]*=l,Ln.elements[2]*=l,Ln.elements[4]*=h,Ln.elements[5]*=h,Ln.elements[6]*=h,Ln.elements[8]*=d,Ln.elements[9]*=d,Ln.elements[10]*=d,t.setFromRotationMatrix(Ln),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,i,r,a,o=Bn,c=!1){const l=this.elements,h=2*r/(t-e),d=2*r/(n-i),u=(t+e)/(t-e),f=(n+i)/(n-i);let p,x;if(c)p=r/(a-r),x=a*r/(a-r);else if(o===Bn)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===dr)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=d,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,r,a,o=Bn,c=!1){const l=this.elements,h=2/(t-e),d=2/(n-i),u=-(t+e)/(t-e),f=-(n+i)/(n-i);let p,x;if(c)p=1/(a-r),x=a/(a-r);else if(o===Bn)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===dr)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=d,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Ga.prototype.isMatrix4=!0;let bt=Ga;const es=new k,Ln=new bt,Df=new k(0,0,0),Uf=new k(1,1,1),gi=new k,wr=new k,_n=new k,Fc=new bt,kc=new $i;class ui{constructor(e=0,t=0,n=0,i=ui.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const i=e.elements,r=i[0],a=i[4],o=i[8],c=i[1],l=i[5],h=i[9],d=i[2],u=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(at(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-at(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(at(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-at(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(at(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-at(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:$e("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Fc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Fc,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return kc.setFromEuler(this),this.setFromQuaternion(kc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ui.DEFAULT_ORDER="XYZ";class ku{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let zf=0;const Oc=new k,ts=new $i,Kn=new bt,Er=new k,Gs=new k,Ff=new k,kf=new $i,Bc=new k(1,0,0),Gc=new k(0,1,0),Hc=new k(0,0,1),Vc={type:"added"},Of={type:"removed"},ns={type:"childadded",child:null},ro={type:"childremoved",child:null};let ao=!0,oo=!0;class jt extends Yi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:zf++}),this.uuid=Ri(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=jt.DEFAULT_UP.clone();const e=new k,t=new ui,n=new $i,i=new k(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new bt},normalMatrix:{value:new Ze}}),this.matrix=new bt,this.matrixWorld=new bt,this.matrixAutoUpdate=ao,this.matrixWorldAutoUpdate=oo,this.matrixWorldNeedsUpdate=!1,this.layers=new ku,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ts.setFromAxisAngle(e,t),this.quaternion.multiply(ts),this}rotateOnWorldAxis(e,t){return ts.setFromAxisAngle(e,t),this.quaternion.premultiply(ts),this}rotateX(e){return this.rotateOnAxis(Bc,e)}rotateY(e){return this.rotateOnAxis(Gc,e)}rotateZ(e){return this.rotateOnAxis(Hc,e)}translateOnAxis(e,t){return Oc.copy(e).applyQuaternion(this.quaternion),this.position.add(Oc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Bc,e)}translateY(e){return this.translateOnAxis(Gc,e)}translateZ(e){return this.translateOnAxis(Hc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Kn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Er.copy(e):Er.set(e,t,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Gs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Kn.lookAt(Gs,Er,this.up):Kn.lookAt(Er,Gs,this.up),this.quaternion.setFromRotationMatrix(Kn),i&&(Kn.extractRotation(i.matrixWorld),ts.setFromRotationMatrix(Kn),this.quaternion.premultiply(ts.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(vt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Vc),ns.child=e,this.dispatchEvent(ns),ns.child=null):vt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Of),ro.child=e,this.dispatchEvent(ro),ro.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Kn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Kn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Kn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Vc),ns.child=e,this.dispatchEvent(ns),ns.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Gs,e,Ff),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Gs,kf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,i=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*i,r[13]+=n-r[1]*t-r[5]*n-r[9]*i,r[14]+=i-r[2]*t-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const d=c[l];r(e.shapes,d)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));i.material=o}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];i.animations.push(r(e.animations,c))}}if(t){const o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),f=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){const c=[];for(const l in o){const h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const i=e.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ai('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ao}static set DEFAULT_MATRIX_AUTO_UPDATE(e){ai('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ao=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ai('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),oo}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){ai('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),oo=e}}jt.DEFAULT_UP=new k(0,1,0);class ot extends jt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Bf={type:"move"};class lo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ot,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ot,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ot,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(const x of e.hand.values()){const m=t.getJointPose(x,n),g=this._getHandJoint(l,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,p=.005;l.inputState.pinching&&u>f+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=f-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Bf)))}return o!==null&&(o.visible=i!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new ot;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const Ou={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},In={h:0,s:0,l:0},Li={h:0,s:0,l:0};function co(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}class Ke{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Bt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ft.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=ft.workingColorSpace){return this.r=e,this.g=t,this.b=n,ft.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=ft.workingColorSpace){if(e=Af(e,1),t=at(t,0,1),n=at(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=co(a,r,e+1/3),this.g=co(a,r,e),this.b=co(a,r,e-1/3)}return ft.colorSpaceToWorking(this,i),this}setStyle(e,t=Bt){function n(r){r!==void 0&&parseFloat(r)<1&&$e("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:$e("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);$e("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Bt){const n=Ou[e.toLowerCase()];return n!==void 0?this.setHex(n,t):$e("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ci(e.r),this.g=ci(e.g),this.b=ci(e.b),this}copyLinearToSRGB(e){return this.r=Ss(e.r),this.g=Ss(e.g),this.b=Ss(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Bt){return ft.workingToColorSpace(nn.copy(this),e),Math.round(at(nn.r*255,0,255))*65536+Math.round(at(nn.g*255,0,255))*256+Math.round(at(nn.b*255,0,255))}getHexString(e=Bt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ft.workingColorSpace){ft.workingToColorSpace(nn.copy(this),t);const n=nn.r,i=nn.g,r=nn.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let c,l;const h=(o+a)/2;if(o===a)c=0,l=0;else{const d=a-o;switch(l=h<=.5?d/(a+o):d/(2-a-o),a){case n:c=(i-r)/d+(i<r?6:0);break;case i:c=(r-n)/d+2;break;case r:c=(n-i)/d+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=ft.workingColorSpace){return ft.workingToColorSpace(nn.copy(this),t),e.r=nn.r,e.g=nn.g,e.b=nn.b,e}getStyle(e=Bt){ft.workingToColorSpace(nn.copy(this),e);const t=nn.r,n=nn.g,i=nn.b;return e!==Bt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(In),this.setHSL(In.h+e,In.s+t,In.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(In),e.getHSL(Li),In.s===0&&(In.h=Li.h),Li.s===0&&(Li.h=In.h);const n=eo(In.h,Li.h,t),i=eo(In.s,Li.s,t),r=eo(In.l,Li.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const nn=new Ke;Ke.NAMES=Ou;class $l{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ke(e),this.near=t,this.far=n}clone(){return new $l(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Ts extends jt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ui,this.environmentIntensity=1,this.environmentRotation=new ui,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const Dn=new k,Zn=new k,ho=new k,Jn=new k,is=new k,ss=new k,Wc=new k,uo=new k,fo=new k,po=new k,mo=new Dt,go=new Dt,xo=new Dt;class ii{constructor(e=new k,t=new k,n=new k){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Dn.subVectors(e,t),i.cross(Dn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){Dn.subVectors(i,t),Zn.subVectors(n,t),ho.subVectors(e,t);const a=Dn.dot(Dn),o=Dn.dot(Zn),c=Dn.dot(ho),l=Zn.dot(Zn),h=Zn.dot(ho),d=a*l-o*o;if(d===0)return r.set(0,0,0),null;const u=1/d,f=(l*c-o*h)*u,p=(a*h-o*c)*u;return r.set(1-f-p,p,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Jn)===null?!1:Jn.x>=0&&Jn.y>=0&&Jn.x+Jn.y<=1}static getInterpolation(e,t,n,i,r,a,o,c){return this.getBarycoord(e,t,n,i,Jn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Jn.x),c.addScaledVector(a,Jn.y),c.addScaledVector(o,Jn.z),c)}static getInterpolatedAttribute(e,t,n,i,r,a){return mo.setScalar(0),go.setScalar(0),xo.setScalar(0),mo.fromBufferAttribute(e,t),go.fromBufferAttribute(e,n),xo.fromBufferAttribute(e,i),a.setScalar(0),a.addScaledVector(mo,r.x),a.addScaledVector(go,r.y),a.addScaledVector(xo,r.z),a}static isFrontFacing(e,t,n,i){return Dn.subVectors(n,t),Zn.subVectors(e,t),Dn.cross(Zn).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Dn.subVectors(this.c,this.b),Zn.subVectors(this.a,this.b),Dn.cross(Zn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return ii.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return ii.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return ii.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return ii.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return ii.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,i=this.b,r=this.c;let a,o;is.subVectors(i,n),ss.subVectors(r,n),uo.subVectors(e,n);const c=is.dot(uo),l=ss.dot(uo);if(c<=0&&l<=0)return t.copy(n);fo.subVectors(e,i);const h=is.dot(fo),d=ss.dot(fo);if(h>=0&&d<=h)return t.copy(i);const u=c*d-h*l;if(u<=0&&c>=0&&h<=0&&c-h>0)return a=c/(c-h),t.copy(n).addScaledVector(is,a);po.subVectors(e,r);const f=is.dot(po),p=ss.dot(po);if(p>=0&&f<=p)return t.copy(r);const x=f*l-c*p;if(x<=0&&l>=0&&p<=0)return o=l/(l-p),t.copy(n).addScaledVector(ss,o);const m=h*p-f*d;if(m<=0&&d-h>=0&&f-p>=0)return Wc.subVectors(r,i),o=(d-h)/(d-h+(f-p)),t.copy(i).addScaledVector(Wc,o);const g=1/(m+x+u);return a=x*g,o=u*g,t.copy(n).addScaledVector(is,a).addScaledVector(ss,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class di{constructor(e=new k(1/0,1/0,1/0),t=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Un.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Un.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Un.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Un):Un.fromBufferAttribute(r,a),Un.applyMatrix4(e.matrixWorld),this.expandByPoint(Un);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Tr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Tr.copy(n.boundingBox)),Tr.applyMatrix4(e.matrixWorld),this.union(Tr)}const i=e.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Un),Un.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Hs),Ar.subVectors(this.max,Hs),rs.subVectors(e.a,Hs),as.subVectors(e.b,Hs),os.subVectors(e.c,Hs),!vo(Gf,rs,as,os,Ar)))return!1;xi.subVectors(as,rs),vi.subVectors(os,as),Ii.subVectors(rs,os);let t=[0,-xi.z,xi.y,0,-vi.z,vi.y,0,-Ii.z,Ii.y,xi.z,0,-xi.x,vi.z,0,-vi.x,Ii.z,0,-Ii.x,-xi.y,xi.x,0,-vi.y,vi.x,0,-Ii.y,Ii.x,0];return vo(t,rs,as,os,Ar)?(Rr.crossVectors(xi,vi),t=[Rr.x,Rr.y,Rr.z],vo(t,rs,as,os,Ar)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Un).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Un).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Qn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Qn=[new k,new k,new k,new k,new k,new k,new k,new k],Un=new k,Tr=new di,rs=new k,as=new k,os=new k,xi=new k,vi=new k,Ii=new k,Hs=new k,Ar=new k,Rr=new k,Di=new k,Gf=[1,0,0,0,1,0,0,0,1];function vo(s,e,t,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Di.fromArray(s,r);const o=i.x*Math.abs(Di.x)+i.y*Math.abs(Di.y)+i.z*Math.abs(Di.z),c=e.dot(Di),l=t.dot(Di),h=n.dot(Di);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}const Vt=new k,Cr=new ie;let Hf=0;class gn extends Yi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Hf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Iu,this.updateRanges=[],this.gpuType=wn,this.version=0,this._normalizationScale=e!==void 0?Va(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Cr.fromBufferAttribute(this,t),Cr.applyMatrix3(e),this.setXY(t,Cr.x,Cr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Vt.fromBufferAttribute(this,t),Vt.applyMatrix3(e),this.setXYZ(t,Vt.x,Vt.y,Vt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Vt.fromBufferAttribute(this,t),Vt.applyMatrix4(e),this.setXYZ(t,Vt.x,Vt.y,Vt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Vt.fromBufferAttribute(this,t),Vt.applyNormalMatrix(e),this.setXYZ(t,Vt.x,Vt.y,Vt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Vt.fromBufferAttribute(this,t),Vt.transformDirection(e),this.setXYZ(t,Vt.x,Vt.y,Vt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Uu(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):zu(e,this.array)}}class Bu extends gn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Gu extends gn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class et extends gn{constructor(e,t,n){super(new Float32Array(e),t,n)}}const Vf=new di,Vs=new k,_o=new k;class Ki{constructor(e=new k,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Vf.setFromPoints(e).getCenter(n);let i=0;for(let r=0,a=e.length;r<a;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Vs.subVectors(e,this.center);const t=Vs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Vs,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(_o.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Vs.copy(e.center).add(_o)),this.expandByPoint(Vs.copy(e.center).sub(_o))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Wf=0;const Tn=new bt,Mo=new jt,ls=new k,Mn=new di,Ws=new di,Hn=new k,Pr=new k,Nr=new k;class Et extends Yi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Wf++}),this.uuid=Ri(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(bf(e)?Gu:Bu)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ze().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Tn.makeRotationFromQuaternion(e),this.applyMatrix4(Tn),this}rotateX(e){return Tn.makeRotationX(e),this.applyMatrix4(Tn),this}rotateY(e){return Tn.makeRotationY(e),this.applyMatrix4(Tn),this}rotateZ(e){return Tn.makeRotationZ(e),this.applyMatrix4(Tn),this}translate(e,t,n){return Tn.makeTranslation(e,t,n),this.applyMatrix4(Tn),this}scale(e,t,n){return Tn.makeScale(e,t,n),this.applyMatrix4(Tn),this}lookAt(e){return Mo.lookAt(e),Mo.updateMatrix(),this.applyMatrix4(Mo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ls).negate(),this.translate(ls.x,ls.y,ls.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let i=0,r=e.length;i<r;i++){const a=e[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new et(n,3))}else{const n=Math.min(e.length,t.count);for(let i=0;i<n;i++){const r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&$e("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new di);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){vt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){const r=t[n];Mn.setFromBufferAttribute(r),this.morphTargetsRelative?(Pr.addVectors(this.boundingBox.min,Mn.min),Nr.addVectors(this.boundingBox.max,Mn.max),this.boundingBox.expandByPoint(Pr),this.boundingBox.expandByPoint(Nr)):(this.boundingBox.expandByPoint(Mn.min),this.boundingBox.expandByPoint(Mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&vt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ki);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){vt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(e){const n=this.boundingSphere.center;if(Mn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];Ws.setFromBufferAttribute(o),this.morphTargetsRelative?(Pr.addVectors(Mn.min,Ws.min),Nr.addVectors(Mn.max,Ws.max),Mn.expandByPoint(Pr),Mn.expandByPoint(Nr)):(Mn.expandByPoint(Ws.min),Mn.expandByPoint(Ws.max))}Mn.getCenter(n);let i=0;for(let r=0,a=e.count;r<a;r++)Hn.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(Hn));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Hn.fromBufferAttribute(o,l),c&&(ls.fromBufferAttribute(e,l),Hn.add(ls)),i=Math.max(i,n.distanceToSquared(Hn))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&vt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){vt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,i=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new gn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));const o=[],c=[],l=new Uint8Array(n.count);for(let I=0;I<n.count;I++)o[I]=new k,c[I]=new k;const h=new k,d=new k,u=new k,f=new ie,p=new ie,x=new ie,m=new k,g=new k;function M(I,C,D){l[I]=l[C]=l[D]=1,h.fromBufferAttribute(n,I),d.fromBufferAttribute(n,C),u.fromBufferAttribute(n,D),f.fromBufferAttribute(r,I),p.fromBufferAttribute(r,C),x.fromBufferAttribute(r,D),d.sub(h),u.sub(h),p.sub(f),x.sub(f);const U=1/(p.x*x.y-x.x*p.y);isFinite(U)&&(m.copy(d).multiplyScalar(x.y).addScaledVector(u,-p.y).multiplyScalar(U),g.copy(u).multiplyScalar(p.x).addScaledVector(d,-x.x).multiplyScalar(U),o[I].add(m),o[C].add(m),o[D].add(m),c[I].add(g),c[C].add(g),c[D].add(g))}let w=this.groups;w.length===0&&(w=[{start:0,count:e.count}]);for(let I=0,C=w.length;I<C;++I){const D=w[I],U=D.start,T=D.count;for(let N=U,F=Math.min(e.count,U+T);N<F;N+=3)M(e.getX(N+0),e.getX(N+1),e.getX(N+2))}const _=new k,y=new k,b=new k,v=new k;function S(I){b.fromBufferAttribute(i,I),v.copy(b);const C=o[I];_.copy(C),_.sub(b.multiplyScalar(b.dot(C))).normalize(),_.lengthSq()===0&&(Math.abs(v.x)<.9?_.set(1,0,0):_.set(0,1,0),_.crossVectors(v,_).normalize()),y.crossVectors(v,C);const U=y.dot(c[I])<0?-1:1;a.setXYZW(I,_.x,_.y,_.z,U)}for(let I=0,C=n.count;I<C;++I)l[I]&&S(I);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new gn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);const i=new k,r=new k,a=new k,o=new k,c=new k,l=new k,h=new k,d=new k;if(e)for(let u=0,f=e.count;u<f;u+=3){const p=e.getX(u+0),x=e.getX(u+1),m=e.getX(u+2);i.fromBufferAttribute(t,p),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,m),h.subVectors(a,r),d.subVectors(i,r),h.cross(d),o.fromBufferAttribute(n,p),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,m),o.add(h),c.add(h),l.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=t.count;u<f;u+=3)i.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,r),d.subVectors(i,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Hn.fromBufferAttribute(e,t),Hn.normalize(),e.setXYZ(t,Hn.x,Hn.y,Hn.z)}toNonIndexed(){function e(o,c){const l=o.array,h=o.itemSize,d=o.normalized,u=new l.constructor(c.length*h);let f=0,p=0;for(let x=0,m=c.length;x<m;x++){o.isInterleavedBufferAttribute?f=c[x]*o.data.stride+o.offset:f=c[x]*h;for(let g=0;g<h;g++)u[p++]=l[f++]}return new gn(u,h,d)}if(this.index===null)return $e("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Et,n=this.index.array,i=this.attributes;for(const o in i){const c=i[o],l=e(c,n);t.setAttribute(o,l)}const r=this.morphAttributes;for(const o in r){const c=[],l=r[o];for(let h=0,d=l.length;h<d;h++){const u=l[h],f=e(u,n);c.push(f)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const l=n[c];e.data.attributes[c]=l.toJSON(e.data)}const i={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){const f=l[d];h.push(f.toJSON(e.data))}h.length>0&&(i[c]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const i=e.attributes;for(const l in i){const h=i[l];this.setAttribute(l,h.clone(t))}const r=e.morphAttributes;for(const l in r){const h=[],d=r[l];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let l=0,h=a.length;l<h;l++){const d=a[l];this.addGroup(d.start,d.count,d.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Xf{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Iu,this.updateRanges=[],this.version=0,this.uuid=Ri()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=Xc(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);const n=new this.array.constructor(e.arrayBuffers[t]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=Xc(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}}function Xc(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=Ri()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}const cn=new k;class La{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i,this._normalizationScale=e!==void 0?Va(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)cn.fromBufferAttribute(this,t),cn.applyMatrix4(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)cn.fromBufferAttribute(this,t),cn.applyNormalMatrix(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)cn.fromBufferAttribute(this,t),cn.transformDirection(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Na("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new gn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new La(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Na("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Uu(e,this.data.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):zu(e,this.data.array)}}const yo=new k,qf=new k,jf=new Ze;class bi{constructor(e=new k(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=yo.subVectors(n,t).cross(qf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const i=e.delta(yo),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(i,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||jf.getNormalMatrix(e),i=this.coplanarPoint(yo).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let Yf=0;class fi extends Yi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Yf++}),this.uuid=Ri(),this.name="",this.type="Material",this.blending=Oi,this.side=Hi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=yu,this.blendDst=Su,this.blendEquation=Ms,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ke(0,0,0),this.blendAlpha=0,this.depthFunc=cr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=xf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ja,this.stencilZFail=Ja,this.stencilZPass=Ja,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){$e(`Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){$e(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const c=r[o];delete c.metadata,a.push(c)}return a}if(t){const r=i(e.textures),a=i(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ke().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new bi().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ie().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ie().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class Kl extends fi{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ke(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let cs;const Xs=new k,hs=new k,us=new k,ds=new ie,qs=new ie,Hu=new bt,Lr=new k,js=new k,Ir=new k,qc=new ie,So=new ie,jc=new ie;class Vu extends jt{constructor(e=new Kl){if(super(),this.isSprite=!0,this.type="Sprite",cs===void 0){cs=new Et;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Xf(t,5);cs.setIndex([0,1,2,0,2,3]),cs.setAttribute("position",new La(n,3,0,!1)),cs.setAttribute("uv",new La(n,2,3,!1))}this.geometry=cs,this.material=e,this.center=new ie(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&vt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),hs.setFromMatrixScale(this.matrixWorld),Hu.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),us.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&hs.multiplyScalar(-us.z);const n=this.material.rotation;let i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));const a=this.center;Dr(Lr.set(-.5,-.5,0),us,a,hs,i,r),Dr(js.set(.5,-.5,0),us,a,hs,i,r),Dr(Ir.set(.5,.5,0),us,a,hs,i,r),qc.set(0,0),So.set(1,0),jc.set(1,1);let o=e.ray.intersectTriangle(Lr,js,Ir,!1,Xs);if(o===null&&(Dr(js.set(-.5,.5,0),us,a,hs,i,r),So.set(0,1),o=e.ray.intersectTriangle(Lr,Ir,js,!1,Xs),o===null))return;const c=e.ray.origin.distanceTo(Xs);c<e.near||c>e.far||t.push({distance:c,point:Xs.clone(),uv:ii.getInterpolation(Xs,Lr,js,Ir,qc,So,jc,new ie),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){const t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}}function Dr(s,e,t,n,i,r){ds.subVectors(s,t).addScalar(.5).multiply(n),i!==void 0?(qs.x=r*ds.x-i*ds.y,qs.y=i*ds.x+r*ds.y):qs.copy(ds),s.copy(e),s.x+=qs.x,s.y+=qs.y,s.applyMatrix4(Hu)}const ei=new k,bo=new k,Ur=new k,zr=new k;class Zl{constructor(e=new k,t=new k(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ei)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=ei.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ei.copy(this.origin).addScaledVector(this.direction,t),ei.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){bo.copy(e).add(t).multiplyScalar(.5),Ur.copy(t).sub(e).normalize(),zr.copy(this.origin).sub(bo);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Ur),o=zr.dot(this.direction),c=-zr.dot(Ur),l=zr.lengthSq(),h=Math.abs(1-a*a);let d,u,f,p;if(h>0)if(d=a*c-o,u=a*o-c,p=r*h,d>=0)if(u>=-p)if(u<=p){const x=1/h;d*=x,u*=x,f=d*(d+a*u+2*o)+u*(a*d+u+2*c)+l}else u=r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*c)+l;else u=-r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*c)+l;else u<=-p?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-c),r),f=-d*d+u*(u+2*c)+l):u<=p?(d=0,u=Math.min(Math.max(-r,-c),r),f=u*(u+2*c)+l):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-c),r),f=-d*d+u*(u+2*c)+l);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(bo).addScaledVector(Ur,u),f}intersectSphere(e,t){if(e.radius<0)return null;ei.subVectors(e.center,this.origin);const n=ei.dot(this.direction),i=ei.dot(ei)-n*n,r=e.radius*e.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,a,o,c;const l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(e.min.x-u.x)*l,i=(e.max.x-u.x)*l):(n=(e.max.x-u.x)*l,i=(e.min.x-u.x)*l),h>=0?(r=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),d>=0?(o=(e.min.z-u.z)*d,c=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,c=(e.min.z-u.z)*d),n>c||o>i)||((o>n||n!==n)&&(n=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,ei)!==null}intersectTriangle(e,t,n,i,r){const a=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,d=e.x-a.x,u=e.y-a.y,f=e.z-a.z,p=t.x-a.x,x=t.y-a.y,m=t.z-a.z,g=n.x-a.x,M=n.y-a.y,w=n.z-a.z,_=Math.abs(c),y=Math.abs(l),b=Math.abs(h);let v,S,I,C,D,U,T,N,F,H,V,Q;if(_>=y&&_>=b?(I=c,U=d,F=p,Q=g,c>=0?(v=l,S=h,C=u,D=f,T=x,N=m,H=M,V=w):(v=h,S=l,C=f,D=u,T=m,N=x,H=w,V=M)):y>=b?(I=l,U=u,F=x,Q=M,l>=0?(v=h,S=c,C=f,D=d,T=m,N=p,H=w,V=g):(v=c,S=h,C=d,D=f,T=p,N=m,H=g,V=w)):(I=h,U=f,F=m,Q=w,h>=0?(v=c,S=l,C=d,D=u,T=p,N=x,H=g,V=M):(v=l,S=c,C=u,D=d,T=x,N=p,H=M,V=g)),I===0)return null;const j=v/I,J=S/I,ue=1/I,oe=C-j*U,K=D-J*U,$=T-j*F,de=N-J*F,Pe=H-j*Q,He=V-J*Q,Ee=Pe*de-He*$,Ve=oe*He-K*Pe,Nt=$*K-de*oe;if(i){if(Ee<0||Ve<0||Nt<0)return null}else if((Ee<0||Ve<0||Nt<0)&&(Ee>0||Ve>0||Nt>0))return null;const We=Ee+Ve+Nt;if(We===0)return null;const rt=ue*(Ee*U+Ve*F+Nt*Q);return(We>0?rt<0:rt>0)?null:this.at(rt/We,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Bi extends fi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ke(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ui,this.combine=Ul,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Yc=new bt,Ui=new Zl,Fr=new Ki,$c=new k,kr=new k,Or=new k,Br=new k,Kc=new k,Zc=new k,Jc=new k,Gr=new ie,Hr=new ie,Vr=new ie,wo=new Dt,Wr=new Dt,Qc=new k,Xr=new k;class me extends jt{constructor(e=new Et,t=new Bi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){const i=this.geometry,r=i.attributes[e],a=i.morphAttributes[e],o=i.morphTargetsRelative;n.fromBufferAttribute(r,t);const c=this.morphTargetInfluences;if(a&&c){Wr.setScalar(0);for(let l=0,h=a.length;l<h;l++){const d=c[l];d!==0&&(wo.fromBufferAttribute(a[l],t),o?Wr.addScaledVector(wo,d):Wr.addScaledVector(wo.sub(n),d))}n.add(Wr)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Fr.copy(n.boundingSphere),Fr.applyMatrix4(r),Ui.copy(e.ray).recast(e.near),!(Fr.containsPoint(Ui.origin)===!1&&(Ui.intersectSphere(Fr,$c)===null||Ui.origin.distanceToSquared($c)>(e.far-e.near)**2))&&(Yc.copy(r).invert(),Ui.copy(e.ray).applyMatrix4(Yc),!(n.boundingBox!==null&&Ui.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ui)))}_computeIntersections(e,t,n){let i;const r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=u.length;p<x;p++){const m=u[p],g=a[m.materialIndex],M=Math.max(m.start,f.start),w=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let _=M,y=w;_<y;_+=3){const b=o.getX(_),v=o.getX(_+1),S=o.getX(_+2);i=qr(this,g,e,n,l,h,d,b,v,S),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const p=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const M=o.getX(m),w=o.getX(m+1),_=o.getX(m+2);i=qr(this,a,e,n,l,h,d,M,w,_),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(a))for(let p=0,x=u.length;p<x;p++){const m=u[p],g=a[m.materialIndex],M=Math.max(m.start,f.start),w=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let _=M,y=w;_<y;_+=3){const b=_,v=_+1,S=_+2;i=qr(this,g,e,n,l,h,d,b,v,S),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const p=Math.max(0,f.start),x=Math.min(c.count,f.start+f.count);for(let m=p,g=x;m<g;m+=3){const M=m,w=m+1,_=m+2;i=qr(this,a,e,n,l,h,d,M,w,_),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}}function $f(s,e,t,n,i,r,a,o){let c;if(e.side===Jt?c=n.intersectTriangle(a,r,i,!0,o):c=n.intersectTriangle(i,r,a,e.side===Hi,o),c===null)return null;Xr.copy(o),Xr.applyMatrix4(s.matrixWorld);const l=t.ray.origin.distanceTo(Xr);return l<t.near||l>t.far?null:{distance:l,point:Xr.clone(),object:s}}function qr(s,e,t,n,i,r,a,o,c,l){s.getVertexAttribute("position",o,kr),s.getVertexAttribute("position",c,Or),s.getVertexAttribute("position",l,Br);const h=$f(s,e,t,n,kr,Or,Br,Qc);if(h){const d=new k;ii.getBarycoord(Qc,kr,Or,Br,d),i&&(s.getVertexAttribute("uv",o,Gr),s.getVertexAttribute("uv",c,Hr),s.getVertexAttribute("uv",l,Vr),h.uv=new ie().addScaledVector(Gr,d.x).addScaledVector(Hr,d.y).addScaledVector(Vr,d.z)),r&&(s.getVertexAttribute("uv1",o,Gr),s.getVertexAttribute("uv1",c,Hr),s.getVertexAttribute("uv1",l,Vr),h.uv1=new ie().addScaledVector(Gr,d.x).addScaledVector(Hr,d.y).addScaledVector(Vr,d.z)),a&&(s.getVertexAttribute("normal",o,Kc),s.getVertexAttribute("normal",c,Zc),s.getVertexAttribute("normal",l,Jc),h.normal=new k().addScaledVector(Kc,d.x).addScaledVector(Zc,d.y).addScaledVector(Jc,d.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:c,c:l,normal:new k,materialIndex:0};ii.getNormal(kr,Or,Br,u.normal),h.face=u,h.barycoord=d}return h}class Jl extends an{constructor(e=null,t=1,n=1,i,r,a,o,c,l=Ot,h=Ot,d,u){super(null,a,o,c,l,h,i,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class eh extends gn{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const fs=new bt,th=new bt,jr=[],nh=new di,Kf=new bt,Ys=new me,$s=new Ki;class Zf extends me{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new eh(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Kf)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new di),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,fs),nh.copy(e.boundingBox).applyMatrix4(fs),this.boundingBox.union(nh)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ki),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,fs),$s.copy(e.boundingSphere).applyMatrix4(fs),this.boundingSphere.union($s)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(e,t){const n=this.matrixWorld,i=this.count;if(Ys.geometry=this.geometry,Ys.material=this.material,Ys.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),$s.copy(this.boundingSphere),$s.applyMatrix4(n),e.ray.intersectsSphere($s)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,fs),th.multiplyMatrices(n,fs),Ys.matrixWorld=th,Ys.raycast(e,jr);for(let a=0,o=jr.length;a<o;a++){const c=jr[a];c.instanceId=r,c.object=this,t.push(c)}jr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new eh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Jl(new Float32Array(i*this.count),i,this.count,Ha,wn));const r=this.morphTexture.source.data.data;let a=0;for(let l=0;l<n.length;l++)a+=n[l];const o=this.geometry.morphTargetsRelative?1:1-a,c=i*e;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const zi=new Ki,Jf=new ie(.5,.5),Yr=new k;class fr{constructor(e=new bi,t=new bi,n=new bi,i=new bi,r=new bi,a=new bi){this.planes=[e,t,n,i,r,a]}set(e,t,n,i,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Bn,n=!1){const i=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],d=r[5],u=r[6],f=r[7],p=r[8],x=r[9],m=r[10],g=r[11],M=r[12],w=r[13],_=r[14],y=r[15];if(i[0].setComponents(l-a,f-h,g-p,y-M).normalize(),i[1].setComponents(l+a,f+h,g+p,y+M).normalize(),i[2].setComponents(l+o,f+d,g+x,y+w).normalize(),i[3].setComponents(l-o,f-d,g-x,y-w).normalize(),n)i[4].setComponents(c,u,m,_).normalize(),i[5].setComponents(l-c,f-u,g-m,y-_).normalize();else if(i[4].setComponents(l-c,f-u,g-m,y-_).normalize(),t===Bn)i[5].setComponents(l+c,f+u,g+m,y+_).normalize();else if(t===dr)i[5].setComponents(c,u,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),zi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),zi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(zi)}intersectsSprite(e){zi.center.set(0,0,0);const t=Jf.distanceTo(e.center);return zi.radius=.7071067811865476+t,zi.applyMatrix4(e.matrixWorld),this.intersectsSphere(zi)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(Yr.x=i.normal.x>0?e.max.x:e.min.x,Yr.y=i.normal.y>0?e.max.y:e.min.y,Yr.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Yr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const ih=new bt;class Ql{constructor(){this.coordinateSystem=Bn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let i=0;i<t.length;i++){const r=t[i];ih.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new fr),n[i].setFromProjectionMatrix(ih,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let i=0;i<e._count;i++)t[i]===void 0&&(t[i]=new fr),t[i].copy(n[i]);return this._count=e._count,this}clone(){return new Ql().copy(this)}}class Wu extends fi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ke(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Ia=new k,Da=new k,sh=new bt,Ks=new Zl,$r=new Ki,Eo=new k,rh=new k;class Qf extends jt{constructor(e=new Et,t=new Wu){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)Ia.fromBufferAttribute(t,i-1),Da.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Ia.distanceTo(Da);e.setAttribute("lineDistance",new et(n,1))}else $e("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),$r.copy(n.boundingSphere),$r.applyMatrix4(i),$r.radius+=r,e.ray.intersectsSphere($r)===!1)return;sh.copy(i).invert(),Ks.copy(e.ray).applyMatrix4(sh);const o=r/i.getMaxScaleOnAxis(),c=o*o,l=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){const f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let x=f,m=p-1;x<m;x+=l){const g=h.getX(x),M=h.getX(x+1),w=Kr(this,e,Ks,c,g,M,x);w&&t.push(w)}if(this.isLineLoop){const x=h.getX(p-1),m=h.getX(f),g=Kr(this,e,Ks,c,x,m,p-1);g&&t.push(g)}}else{const f=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let x=f,m=p-1;x<m;x+=l){const g=Kr(this,e,Ks,c,x,x+1,x);g&&t.push(g)}if(this.isLineLoop){const x=Kr(this,e,Ks,c,p-1,f,p-1);x&&t.push(x)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Kr(s,e,t,n,i,r,a){const o=s.geometry.attributes.position;if(Ia.fromBufferAttribute(o,i),Da.fromBufferAttribute(o,r),t.distanceSqToSegment(Ia,Da,Eo,rh)>n)return;Eo.applyMatrix4(s.matrixWorld);const l=e.ray.origin.distanceTo(Eo);if(!(l<e.near||l>e.far))return{distance:l,point:rh.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}class ec extends fi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ke(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const ah=new bt,wl=new Zl,Zr=new Ki,Jr=new k;class er extends jt{constructor(e=new Et,t=new ec){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Zr.copy(n.boundingSphere),Zr.applyMatrix4(i),Zr.radius+=r,e.ray.intersectsSphere(Zr)===!1)return;ah.copy(i).invert(),wl.copy(e.ray).applyMatrix4(ah);const o=r/i.getMaxScaleOnAxis(),c=o*o,l=n.index,d=n.attributes.position;if(l!==null){const u=Math.max(0,a.start),f=Math.min(l.count,a.start+a.count);for(let p=u,x=f;p<x;p++){const m=l.getX(p);Jr.fromBufferAttribute(d,m),oh(Jr,m,c,i,e,t,this)}}else{const u=Math.max(0,a.start),f=Math.min(d.count,a.start+a.count);for(let p=u,x=f;p<x;p++)Jr.fromBufferAttribute(d,p),oh(Jr,p,c,i,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function oh(s,e,t,n,i,r,a){const o=wl.distanceSqToPoint(s);if(o<t){const c=new k;wl.closestPointToPoint(s,c),c.applyMatrix4(n);const l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}class Xu extends an{constructor(e=[],t=Ai,n,i,r,a,o,c,l,h){super(e,t,n,i,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Zi extends an{constructor(e,t,n,i,r,a,o,c,l){super(e,t,n,i,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class As extends an{constructor(e,t,n=Yn,i,r,a,o=Ot,c=Ot,l,h=hi,d=1){if(h!==hi&&h!==ti)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:e,height:t,depth:d};super(u,i,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Yl(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class qu extends As{constructor(e,t=Yn,n=Ai,i,r,a=Ot,o=Ot,c,l=hi){const h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,n,i,r,a,o,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class ju extends an{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class pi extends Et{constructor(e=1,t=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const c=[],l=[],h=[],d=[];let u=0,f=0;p("z","y","x",-1,-1,n,t,e,a,r,0),p("z","y","x",1,-1,n,t,-e,a,r,1),p("x","z","y",1,1,e,n,t,i,a,2),p("x","z","y",1,-1,e,n,-t,i,a,3),p("x","y","z",1,-1,e,t,n,i,r,4),p("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(c),this.setAttribute("position",new et(l,3)),this.setAttribute("normal",new et(h,3)),this.setAttribute("uv",new et(d,2));function p(x,m,g,M,w,_,y,b,v,S,I){const C=_/v,D=y/S,U=_/2,T=y/2,N=b/2,F=v+1,H=S+1;let V=0,Q=0;const j=new k;for(let J=0;J<H;J++){const ue=J*D-T;for(let oe=0;oe<F;oe++){const K=oe*C-U;j[x]=K*M,j[m]=ue*w,j[g]=N,l.push(j.x,j.y,j.z),j[x]=0,j[m]=0,j[g]=b>0?1:-1,h.push(j.x,j.y,j.z),d.push(oe/v),d.push(1-J/S),V+=1}}for(let J=0;J<S;J++)for(let ue=0;ue<v;ue++){const oe=u+ue+F*J,K=u+ue+F*(J+1),$=u+(ue+1)+F*(J+1),de=u+(ue+1)+F*J;c.push(oe,K,de),c.push(K,$,de),Q+=6}o.addGroup(f,Q,I),f+=Q,u+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new pi(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class pr extends Et{constructor(e=1,t=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:i,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));const a=[],o=[],c=[],l=[],h=t/2,d=Math.PI/2*e,u=t,f=2*d+u,p=n*2+r,x=i+1,m=new k,g=new k;for(let M=0;M<=p;M++){let w=0,_=0,y=0,b=0;if(M<=n){const I=M/n,C=I*Math.PI/2;_=-h-e*Math.cos(C),y=e*Math.sin(C),b=-e*Math.cos(C),w=I*d}else if(M<=n+r){const I=(M-n)/r;_=-h+I*t,y=e,b=0,w=d+I*u}else{const I=(M-n-r)/n,C=I*Math.PI/2;_=h+e*Math.sin(C),y=e*Math.cos(C),b=e*Math.sin(C),w=d+u+I*d}const v=Math.max(0,Math.min(1,w/f));let S=0;M===0?S=-.5/i:M===p&&(S=.5/i);for(let I=0;I<=i;I++){const C=I/i,D=C*Math.PI*2,U=Math.sin(D),T=Math.cos(D);g.x=-y*T,g.y=_,g.z=y*U,o.push(g.x,g.y,g.z),m.set(-y*T,b,y*U),m.normalize(),c.push(m.x,m.y,m.z),l.push(C+S,v)}if(M>0){const I=(M-1)*x;for(let C=0;C<i;C++){const D=I+C,U=I+C+1,T=M*x+C,N=M*x+C+1;a.push(D,U,T),a.push(U,N,T)}}}this.setIndex(a),this.setAttribute("position",new et(o,3)),this.setAttribute("normal",new et(c,3)),this.setAttribute("uv",new et(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new pr(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}}class tc extends Et{constructor(e=1,t=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);const r=[],a=[],o=[],c=[],l=new k,h=new ie;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let d=0,u=3;d<=t;d++,u+=3){const f=n+d/t*i;l.x=e*Math.cos(f),l.y=e*Math.sin(f),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[u]/e+1)/2,h.y=(a[u+1]/e+1)/2,c.push(h.x,h.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new et(a,3)),this.setAttribute("normal",new et(o,3)),this.setAttribute("uv",new et(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new tc(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class gt extends Et{constructor(e=1,t=1,n=1,i=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};const l=this;i=Math.floor(i),r=Math.floor(r);const h=[],d=[],u=[],f=[];let p=0;const x=[],m=n/2;let g=0;M(),a===!1&&(e>0&&w(!0),t>0&&w(!1)),this.setIndex(h),this.setAttribute("position",new et(d,3)),this.setAttribute("normal",new et(u,3)),this.setAttribute("uv",new et(f,2));function M(){const _=new k,y=new k;let b=0;const v=(t-e)/n;for(let S=0;S<=r;S++){const I=[],C=S/r,D=C*(t-e)+e;for(let U=0;U<=i;U++){const T=U/i,N=T*c+o,F=Math.sin(N),H=Math.cos(N);y.x=D*F,y.y=-C*n+m,y.z=D*H,d.push(y.x,y.y,y.z),_.set(F,v,H).normalize(),u.push(_.x,_.y,_.z),f.push(T,1-C),I.push(p++)}x.push(I)}for(let S=0;S<i;S++)for(let I=0;I<r;I++){const C=x[I][S],D=x[I+1][S],U=x[I+1][S+1],T=x[I][S+1];(e>0||I!==0)&&(h.push(C,D,T),b+=3),(t>0||I!==r-1)&&(h.push(D,U,T),b+=3)}l.addGroup(g,b,0),g+=b}function w(_){const y=p,b=new ie,v=new k;let S=0;const I=_===!0?e:t,C=_===!0?1:-1;for(let U=1;U<=i;U++)d.push(0,m*C,0),u.push(0,C,0),f.push(.5,.5),p++;const D=p;for(let U=0;U<=i;U++){const N=U/i*c+o,F=Math.cos(N),H=Math.sin(N);v.x=I*H,v.y=m*C,v.z=I*F,d.push(v.x,v.y,v.z),u.push(0,C,0),b.x=F*.5+.5,b.y=H*.5*C+.5,f.push(b.x,b.y),p++}for(let U=0;U<i;U++){const T=y+U,N=D+U;_===!0?h.push(N,N+1,T):h.push(N+1,N,T),S+=3}l.addGroup(g,S,_===!0?1:2),g+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new gt(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Wa extends gt{constructor(e=1,t=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new Wa(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class $n{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){$e("Curve: .getPoint() not implemented.")}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,i=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(i),t.push(r),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const n=this.getLengths();let i=0;const r=n.length;let a;t?a=t:a=e*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(i=Math.floor(o+(c-o)/2),l=n[i]-a,l<0)o=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===a)return i/(r-1);const h=n[i],u=n[i+1]-h,f=(a-h)/u;return(i+f)/(r-1)}getTangent(e,t){let i=e-1e-4,r=e+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),c=t||(a.isVector2?new ie:new k);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){const n=new k,i=[],r=[],a=[],o=new k,c=new bt;for(let f=0;f<=e;f++){const p=f/e;i[f]=this.getTangentAt(p,new k)}r[0]=new k,a[0]=new k;let l=Number.MAX_VALUE;const h=Math.abs(i[0].x),d=Math.abs(i[0].y),u=Math.abs(i[0].z);h<=l&&(l=h,n.set(1,0,0)),d<=l&&(l=d,n.set(0,1,0)),u<=l&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(at(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(o,p))}a[f].crossVectors(i[f],r[f])}if(t===!0){let f=Math.acos(at(r[0].dot(r[e]),-1,1));f/=e,i[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let p=1;p<=e;p++)r[p].applyMatrix4(c.makeRotationAxis(i[p],f*p)),a[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}}class nc extends $n{constructor(e=0,t=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(e,t=new ie){const n=t,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+e*r;let c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=c-this.aX,f=l-this.aY;c=u*h-f*d+this.aX,l=u*d+f*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class e0 extends nc{constructor(e,t,n,i,r,a){super(e,t,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function ic(){let s=0,e=0,t=0,n=0;function i(r,a,o,c){s=r,e=o,t=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){i(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,d){let u=(a-r)/l-(o-r)/(l+h)+(o-a)/h,f=(o-a)/h-(c-a)/(h+d)+(c-o)/d;u*=h,f*=h,i(a,o,u,f)},calc:function(r){const a=r*r,o=a*r;return s+e*r+t*a+n*o}}}const lh=new k,ch=new k,To=new ic,Ao=new ic,Ro=new ic;class t0 extends $n{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new k){const n=t,i=this.points,r=i.length,a=(r-(this.closed?0:1))*e;let o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=i[(o-1)%r]:(ch.subVectors(i[0],i[1]).add(i[0]),l=ch);const d=i[o%r],u=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(lh.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=lh),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(l.distanceToSquared(d),f),x=Math.pow(d.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(h),f);x<1e-4&&(x=1),p<1e-4&&(p=x),m<1e-4&&(m=x),To.initNonuniformCatmullRom(l.x,d.x,u.x,h.x,p,x,m),Ao.initNonuniformCatmullRom(l.y,d.y,u.y,h.y,p,x,m),Ro.initNonuniformCatmullRom(l.z,d.z,u.z,h.z,p,x,m)}else this.curveType==="catmullrom"&&(To.initCatmullRom(l.x,d.x,u.x,h.x,this.tension),Ao.initCatmullRom(l.y,d.y,u.y,h.y,this.tension),Ro.initCatmullRom(l.z,d.z,u.z,h.z,this.tension));return n.set(To.calc(c),Ao.calc(c),Ro.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(new k().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function hh(s,e,t,n,i){const r=(n-e)*.5,a=(i-t)*.5,o=s*s,c=s*o;return(2*t-2*n+r+a)*c+(-3*t+3*n-2*r-a)*o+r*s+t}function n0(s,e){const t=1-s;return t*t*e}function i0(s,e){return 2*(1-s)*s*e}function s0(s,e){return s*s*e}function ar(s,e,t,n){return n0(s,e)+i0(s,t)+s0(s,n)}function r0(s,e){const t=1-s;return t*t*t*e}function a0(s,e){const t=1-s;return 3*t*t*s*e}function o0(s,e){return 3*(1-s)*s*s*e}function l0(s,e){return s*s*s*e}function or(s,e,t,n,i){return r0(s,e)+a0(s,t)+o0(s,n)+l0(s,i)}class Yu extends $n{constructor(e=new ie,t=new ie,n=new ie,i=new ie){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new ie){const n=t,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(or(e,i.x,r.x,a.x,o.x),or(e,i.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class c0 extends $n{constructor(e=new k,t=new k,n=new k,i=new k){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new k){const n=t,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(or(e,i.x,r.x,a.x,o.x),or(e,i.y,r.y,a.y,o.y),or(e,i.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class $u extends $n{constructor(e=new ie,t=new ie){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ie){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ie){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class h0 extends $n{constructor(e=new k,t=new k){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new k){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new k){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Ku extends $n{constructor(e=new ie,t=new ie,n=new ie){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ie){const n=t,i=this.v0,r=this.v1,a=this.v2;return n.set(ar(e,i.x,r.x,a.x),ar(e,i.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class u0 extends $n{constructor(e=new k,t=new k,n=new k){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new k){const n=t,i=this.v0,r=this.v1,a=this.v2;return n.set(ar(e,i.x,r.x,a.x),ar(e,i.y,r.y,a.y),ar(e,i.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class sc extends $n{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ie){const n=t,i=this.points,r=(i.length-1)*e,a=Math.floor(r),o=r-a,c=i[a===0?a:a-1],l=i[a],h=i[a>i.length-2?i.length-1:a+1],d=i[a>i.length-3?i.length-1:a+2];return n.set(hh(o,c.x,l.x,h.x,d.x),hh(o,c.y,l.y,h.y,d.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(i.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(new ie().fromArray(i))}return this}}var El=Object.freeze({__proto__:null,ArcCurve:e0,CatmullRomCurve3:t0,CubicBezierCurve:Yu,CubicBezierCurve3:c0,EllipseCurve:nc,LineCurve:$u,LineCurve3:h0,QuadraticBezierCurve:Ku,QuadraticBezierCurve3:u0,SplineCurve:sc});class d0 extends $n{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new El[n](t,e))}return this}getPoint(e,t){const n=e*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,t)}r++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,c=a.getPoints(o);for(let l=0;l<c.length;l++){const h=c[l];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){const i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const i=e.curves[t];this.curves.push(new El[i.type]().fromJSON(i))}return this.cacheLengths=null,this}}class Tl extends d0{constructor(e){super(),this.type="Path",this.currentPoint=new ie,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const n=new $u(this.currentPoint.clone(),new ie(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){const r=new Ku(this.currentPoint.clone(),new ie(e,t),new ie(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,r,a){const o=new Yu(this.currentPoint.clone(),new ie(e,t),new ie(n,i),new ie(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),n=new sc(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,r,a){const o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+o,t+c,n,i,r,a),this}absarc(e,t,n,i,r,a){return this.absellipse(e,t,n,n,i,r,a),this}ellipse(e,t,n,i,r,a,o,c){const l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+l,t+h,n,i,r,a,o,c),this}absellipse(e,t,n,i,r,a,o,c){const l=new nc(e,t,n,i,r,a,o,c);if(this.curves.length>0){const d=l.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(l);const h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class Xi extends Tl{constructor(e){super(e),this.uuid=Ri(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){const i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const i=e.holes[t];this.holes.push(new Tl().fromJSON(i))}return this}}function f0(s,e,t=2){const n=e&&e.length,i=n?e[0]*t:s.length;let r=Zu(s,0,i,t,!0);const a=[];if(!r||r.next===r.prev)return a;let o,c,l;if(n&&(r=v0(s,e,r,t)),s.length>80*t){o=s[0],c=s[1];let h=o,d=c;for(let u=t;u<i;u+=t){const f=s[u],p=s[u+1];f<o&&(o=f),p<c&&(c=p),f>h&&(h=f),p>d&&(d=p)}l=Math.max(h-o,d-c),l=l!==0?32767/l:0}return mr(r,a,t,o,c,l,0),a}function Zu(s,e,t,n,i){let r;if(i===C0(s,e,t,n)>0)for(let a=e;a<t;a+=n)r=uh(a/n|0,s[a],s[a+1],r);else for(let a=t-n;a>=e;a-=n)r=uh(a/n|0,s[a],s[a+1],r);return r&&Rs(r,r.next)&&(xr(r),r=r.next),r}function qi(s,e){if(!s)return s;e||(e=s);let t=s,n;do if(n=!1,!t.steiner&&(Rs(t,t.next)||Ut(t.prev,t,t.next)===0)){if(xr(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function mr(s,e,t,n,i,r,a){if(!s)return;!a&&r&&b0(s,n,i,r);let o=s;for(;s.prev!==s.next;){const c=s.prev,l=s.next;if(r?m0(s,n,i,r):p0(s)){e.push(c.i,s.i,l.i),xr(s),s=l.next,o=l.next;continue}if(s=l,s===o){a?a===1?(s=g0(qi(s),e),mr(s,e,t,n,i,r,2)):a===2&&x0(s,e,t,n,i,r):mr(qi(s),e,t,n,i,r,1);break}}}function p0(s){const e=s.prev,t=s,n=s.next;if(Ut(e,t,n)>=0)return!1;const i=e.x,r=t.x,a=n.x,o=e.y,c=t.y,l=n.y,h=Math.min(i,r,a),d=Math.min(o,c,l),u=Math.max(i,r,a),f=Math.max(o,c,l);let p=n.next;for(;p!==e;){if(p.x>=h&&p.x<=u&&p.y>=d&&p.y<=f&&tr(i,o,r,c,a,l,p.x,p.y)&&Ut(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function m0(s,e,t,n){const i=s.prev,r=s,a=s.next;if(Ut(i,r,a)>=0)return!1;const o=i.x,c=r.x,l=a.x,h=i.y,d=r.y,u=a.y,f=Math.min(o,c,l),p=Math.min(h,d,u),x=Math.max(o,c,l),m=Math.max(h,d,u),g=Al(f,p,e,t,n),M=Al(x,m,e,t,n);let w=s.prevZ,_=s.nextZ;for(;w&&w.z>=g&&_&&_.z<=M;){if(w.x>=f&&w.x<=x&&w.y>=p&&w.y<=m&&w!==i&&w!==a&&tr(o,h,c,d,l,u,w.x,w.y)&&Ut(w.prev,w,w.next)>=0||(w=w.prevZ,_.x>=f&&_.x<=x&&_.y>=p&&_.y<=m&&_!==i&&_!==a&&tr(o,h,c,d,l,u,_.x,_.y)&&Ut(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;w&&w.z>=g;){if(w.x>=f&&w.x<=x&&w.y>=p&&w.y<=m&&w!==i&&w!==a&&tr(o,h,c,d,l,u,w.x,w.y)&&Ut(w.prev,w,w.next)>=0)return!1;w=w.prevZ}for(;_&&_.z<=M;){if(_.x>=f&&_.x<=x&&_.y>=p&&_.y<=m&&_!==i&&_!==a&&tr(o,h,c,d,l,u,_.x,_.y)&&Ut(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function g0(s,e){let t=s;do{const n=t.prev,i=t.next.next;!Rs(n,i)&&Qu(n,t,t.next,i)&&gr(n,i)&&gr(i,n)&&(e.push(n.i,t.i,i.i),xr(t),xr(t.next),t=s=i),t=t.next}while(t!==s);return qi(t)}function x0(s,e,t,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&T0(a,o)){let c=ed(a,o);a=qi(a,a.next),c=qi(c,c.next),mr(a,e,t,n,i,r,0),mr(c,e,t,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function v0(s,e,t,n){const i=[];for(let r=0,a=e.length;r<a;r++){const o=e[r]*n,c=r<a-1?e[r+1]*n:s.length,l=Zu(s,o,c,n,!1);l===l.next&&(l.steiner=!0),i.push(E0(l))}i.sort(_0);for(let r=0;r<i.length;r++)t=M0(i[r],t);return t}function _0(s,e){let t=s.x-e.x;if(t===0&&(t=s.y-e.y,t===0)){const n=(s.next.y-s.y)/(s.next.x-s.x),i=(e.next.y-e.y)/(e.next.x-e.x);t=n-i}return t}function M0(s,e){const t=y0(s,e);if(!t)return e;const n=ed(t,s);return qi(n,n.next),qi(t,t.next)}function y0(s,e){let t=e;const n=s.x,i=s.y;let r=-1/0,a;if(Rs(s,t))return t;do{if(Rs(s,t.next))return t.next;if(i<=t.y&&i>=t.next.y&&t.next.y!==t.y){const d=t.x+(i-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=n&&d>r&&(r=d,a=t.x<t.next.x?t:t.next,d===n))return a}t=t.next}while(t!==e);if(!a)return null;const o=a,c=a.x,l=a.y;let h=1/0;t=a;do{if(n>=t.x&&t.x>=c&&n!==t.x&&Ju(i<l?n:r,i,c,l,i<l?r:n,i,t.x,t.y)){const d=Math.abs(i-t.y)/(n-t.x);gr(t,s)&&(d<h||d===h&&(t.x>a.x||t.x===a.x&&S0(a,t)))&&(a=t,h=d)}t=t.next}while(t!==o);return a}function S0(s,e){return Ut(s.prev,s,e.prev)<0&&Ut(e.next,s,s.next)<0}function b0(s,e,t,n){let i=s;do i.z===0&&(i.z=Al(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,w0(i)}function w0(s){let e,t=1;do{let n=s,i;s=null;let r=null;for(e=0;n;){e++;let a=n,o=0;for(let l=0;l<t&&(o++,a=a.nextZ,!!a);l++);let c=t;for(;o>0||c>0&&a;)o!==0&&(c===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,c--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,t*=2}while(e>1);return s}function Al(s,e,t,n,i){return s=(s-t)*i|0,e=(e-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,s|e<<1}function E0(s){let e=s,t=s;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==s);return t}function Ju(s,e,t,n,i,r,a,o){return(i-a)*(e-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(i-a)*(n-o)}function tr(s,e,t,n,i,r,a,o){return!(s===a&&e===o)&&Ju(s,e,t,n,i,r,a,o)}function T0(s,e){return s.next.i!==e.i&&s.prev.i!==e.i&&!A0(s,e)&&(gr(s,e)&&gr(e,s)&&R0(s,e)&&(Ut(s.prev,s,e.prev)||Ut(s,e.prev,e))||Rs(s,e)&&Ut(s.prev,s,s.next)>0&&Ut(e.prev,e,e.next)>0)}function Ut(s,e,t){return(e.y-s.y)*(t.x-e.x)-(e.x-s.x)*(t.y-e.y)}function Rs(s,e){return s.x===e.x&&s.y===e.y}function Qu(s,e,t,n){const i=ea(Ut(s,e,t)),r=ea(Ut(s,e,n)),a=ea(Ut(t,n,s)),o=ea(Ut(t,n,e));return!!(i!==r&&a!==o||i===0&&Qr(s,t,e)||r===0&&Qr(s,n,e)||a===0&&Qr(t,s,n)||o===0&&Qr(t,e,n))}function Qr(s,e,t){return e.x<=Math.max(s.x,t.x)&&e.x>=Math.min(s.x,t.x)&&e.y<=Math.max(s.y,t.y)&&e.y>=Math.min(s.y,t.y)}function ea(s){return s>0?1:s<0?-1:0}function A0(s,e){let t=s;do{if(t.i!==s.i&&t.next.i!==s.i&&t.i!==e.i&&t.next.i!==e.i&&Qu(t,t.next,s,e))return!0;t=t.next}while(t!==s);return!1}function gr(s,e){return Ut(s.prev,s,s.next)<0?Ut(s,e,s.next)>=0&&Ut(s,s.prev,e)>=0:Ut(s,e,s.prev)<0||Ut(s,s.next,e)<0}function R0(s,e){let t=s,n=!1;const i=(s.x+e.x)/2,r=(s.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&i<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==s);return n}function ed(s,e){const t=Rl(s.i,s.x,s.y),n=Rl(e.i,e.x,e.y),i=s.next,r=e.prev;return s.next=e,e.prev=s,t.next=i,i.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function uh(s,e,t,n){const i=Rl(s,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function xr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Rl(s,e,t){return{i:s,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function C0(s,e,t,n){let i=0;for(let r=e,a=t-n;r<t;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class P0{static triangulate(e,t,n=2){return f0(e,t,n)}}class oi{static area(e){const t=e.length;let n=0;for(let i=t-1,r=0;r<t;i=r++)n+=e[i].x*e[r].y-e[r].x*e[i].y;return n*.5}static isClockWise(e){return oi.area(e)<0}static triangulateShape(e,t){const n=[],i=[],r=[];dh(e),fh(n,e);let a=e.length;t.forEach(dh);for(let c=0;c<t.length;c++)i.push(a),a+=t[c].length,fh(n,t[c]);const o=P0.triangulate(n,i);for(let c=0;c<o.length;c+=3)r.push(o.slice(c,c+3));return r}}function dh(s){const e=s.length;e>2&&s[e-1].equals(s[0])&&s.pop()}function fh(s,e){for(let t=0;t<e.length;t++)s.push(e[t].x),s.push(e[t].y)}class Mr extends Et{constructor(e=new Xi([new ie(.5,.5),new ie(-.5,.5),new ie(-.5,-.5),new ie(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const n=this,i=[],r=[];for(let o=0,c=e.length;o<c;o++){const l=e[o];a(l)}this.setAttribute("position",new et(i,3)),this.setAttribute("uv",new et(r,2)),this.computeVertexNormals();function a(o){const c=[],l=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,d=t.depth!==void 0?t.depth:1;let u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,p=t.bevelSize!==void 0?t.bevelSize:f-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3;const g=t.extrudePath,M=t.UVGenerator!==void 0?t.UVGenerator:N0;let w,_=!1,y,b,v,S;if(g){w=g.getSpacedPoints(h),_=!0,u=!1;const ae=g.isCatmullRomCurve3?g.closed:!1;y=g.computeFrenetFrames(h,ae),b=new k,v=new k,S=new k}u||(m=0,f=0,p=0,x=0);const I=o.extractPoints(l);let C=I.shape;const D=I.holes;!oi.isClockWise(C)&&(C=C.reverse());for(let ae=0,ve=D.length;ae<ve;ae++){const pe=D[ae];oi.isClockWise(pe)&&(D[ae]=pe.reverse())}function T(ae){const pe=10000000000000001e-36;let Ne=ae[0];for(let be=1;be<=ae.length;be++){const Je=be%ae.length,Oe=ae[Je],lt=Oe.x-Ne.x,ut=Oe.y-Ne.y,_t=lt*lt+ut*ut,G=Math.max(Math.abs(Oe.x),Math.abs(Oe.y),Math.abs(Ne.x),Math.abs(Ne.y)),Gt=pe*G*G;if(_t<=Gt){ae.splice(Je,1),be--;continue}Ne=Oe}}T(C),D.forEach(T);const N=D.length,F=C;for(let ae=0;ae<N;ae++){const ve=D[ae];C=C.concat(ve)}function H(ae,ve,pe){return ve||vt("ExtrudeGeometry: vec does not exist"),ae.clone().addScaledVector(ve,pe)}const V=C.length;function Q(ae,ve,pe){let Ne,be,Je;const Oe=ae.x-ve.x,lt=ae.y-ve.y,ut=pe.x-ae.x,_t=pe.y-ae.y,G=Oe*Oe+lt*lt,Gt=Oe*_t-lt*ut;if(Math.abs(Gt)>Number.EPSILON){const ct=Math.sqrt(G),Tt=Math.sqrt(ut*ut+_t*_t),ge=ve.x-lt/ct,zt=ve.y+Oe/ct,Xe=pe.x-_t/Tt,Ye=pe.y+ut/Tt,L=((Xe-ge)*_t-(Ye-zt)*ut)/(Oe*_t-lt*ut);Ne=ge+Oe*L-ae.x,be=zt+lt*L-ae.y;const A=Ne*Ne+be*be;if(A<=2)return new ie(Ne,be);Je=Math.sqrt(A/2)}else{let ct=!1;Oe>Number.EPSILON?ut>Number.EPSILON&&(ct=!0):Oe<-Number.EPSILON?ut<-Number.EPSILON&&(ct=!0):Math.sign(lt)===Math.sign(_t)&&(ct=!0),ct?(Ne=-lt,be=Oe,Je=Math.sqrt(G)):(Ne=Oe,be=lt,Je=Math.sqrt(G/2))}return new ie(Ne/Je,be/Je)}const j=[];for(let ae=0,ve=F.length,pe=ve-1,Ne=ae+1;ae<ve;ae++,pe++,Ne++)pe===ve&&(pe=0),Ne===ve&&(Ne=0),j[ae]=Q(F[ae],F[pe],F[Ne]);const J=[];let ue,oe=j.concat();for(let ae=0,ve=N;ae<ve;ae++){const pe=D[ae];ue=[];for(let Ne=0,be=pe.length,Je=be-1,Oe=Ne+1;Ne<be;Ne++,Je++,Oe++)Je===be&&(Je=0),Oe===be&&(Oe=0),ue[Ne]=Q(pe[Ne],pe[Je],pe[Oe]);J.push(ue),oe=oe.concat(ue)}let K;if(m===0)K=oi.triangulateShape(F,D);else{const ae=[],ve=[];for(let pe=0;pe<m;pe++){const Ne=pe/m,be=f*Math.cos(Ne*Math.PI/2),Je=p*Math.sin(Ne*Math.PI/2)+x;for(let Oe=0,lt=F.length;Oe<lt;Oe++){const ut=H(F[Oe],j[Oe],Je);Ve(ut.x,ut.y,-be),Ne===0&&ae.push(ut)}for(let Oe=0,lt=N;Oe<lt;Oe++){const ut=D[Oe];ue=J[Oe];const _t=[];for(let G=0,Gt=ut.length;G<Gt;G++){const ct=H(ut[G],ue[G],Je);Ve(ct.x,ct.y,-be),Ne===0&&_t.push(ct)}Ne===0&&ve.push(_t)}}K=oi.triangulateShape(ae,ve)}const $=K.length,de=p+x;for(let ae=0;ae<V;ae++){const ve=u?H(C[ae],oe[ae],de):C[ae];_?(v.copy(y.normals[0]).multiplyScalar(ve.x),b.copy(y.binormals[0]).multiplyScalar(ve.y),S.copy(w[0]).add(v).add(b),Ve(S.x,S.y,S.z)):Ve(ve.x,ve.y,0)}for(let ae=1;ae<=h;ae++)for(let ve=0;ve<V;ve++){const pe=u?H(C[ve],oe[ve],de):C[ve];_?(v.copy(y.normals[ae]).multiplyScalar(pe.x),b.copy(y.binormals[ae]).multiplyScalar(pe.y),S.copy(w[ae]).add(v).add(b),Ve(S.x,S.y,S.z)):Ve(pe.x,pe.y,d/h*ae)}for(let ae=m-1;ae>=0;ae--){const ve=ae/m,pe=f*Math.cos(ve*Math.PI/2),Ne=p*Math.sin(ve*Math.PI/2)+x;for(let be=0,Je=F.length;be<Je;be++){const Oe=H(F[be],j[be],Ne);Ve(Oe.x,Oe.y,d+pe)}for(let be=0,Je=D.length;be<Je;be++){const Oe=D[be];ue=J[be];for(let lt=0,ut=Oe.length;lt<ut;lt++){const _t=H(Oe[lt],ue[lt],Ne);_?Ve(_t.x,_t.y+w[h-1].y,w[h-1].x+pe):Ve(_t.x,_t.y,d+pe)}}}Pe(),He();function Pe(){const ae=i.length/3;if(u){let ve=0,pe=V*ve;for(let Ne=0;Ne<$;Ne++){const be=K[Ne];Nt(be[2]+pe,be[1]+pe,be[0]+pe)}ve=h+m*2,pe=V*ve;for(let Ne=0;Ne<$;Ne++){const be=K[Ne];Nt(be[0]+pe,be[1]+pe,be[2]+pe)}}else{for(let ve=0;ve<$;ve++){const pe=K[ve];Nt(pe[2],pe[1],pe[0])}for(let ve=0;ve<$;ve++){const pe=K[ve];Nt(pe[0]+V*h,pe[1]+V*h,pe[2]+V*h)}}n.addGroup(ae,i.length/3-ae,0)}function He(){const ae=i.length/3;let ve=0;Ee(F,ve),ve+=F.length;for(let pe=0,Ne=D.length;pe<Ne;pe++){const be=D[pe];Ee(be,ve),ve+=be.length}n.addGroup(ae,i.length/3-ae,1)}function Ee(ae,ve){let pe=ae.length;for(;--pe>=0;){const Ne=pe;let be=pe-1;be<0&&(be=ae.length-1);for(let Je=0,Oe=h+m*2;Je<Oe;Je++){const lt=V*Je,ut=V*(Je+1),_t=ve+Ne+lt,G=ve+be+lt,Gt=ve+be+ut,ct=ve+Ne+ut;We(_t,G,Gt,ct)}}}function Ve(ae,ve,pe){c.push(ae),c.push(ve),c.push(pe)}function Nt(ae,ve,pe){rt(ae),rt(ve),rt(pe);const Ne=i.length/3,be=M.generateTopUV(n,i,Ne-3,Ne-2,Ne-1);pt(be[0]),pt(be[1]),pt(be[2])}function We(ae,ve,pe,Ne){rt(ae),rt(ve),rt(Ne),rt(ve),rt(pe),rt(Ne);const be=i.length/3,Je=M.generateSideWallUV(n,i,be-6,be-3,be-2,be-1);pt(Je[0]),pt(Je[1]),pt(Je[3]),pt(Je[1]),pt(Je[2]),pt(Je[3])}function rt(ae){i.push(c[ae*3+0]),i.push(c[ae*3+1]),i.push(c[ae*3+2])}function pt(ae){r.push(ae.x),r.push(ae.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return L0(t,n,e)}static fromJSON(e,t){const n=[];for(let r=0,a=e.shapes.length;r<a;r++){const o=t[e.shapes[r]];n.push(o)}const i=e.options.extrudePath;return i!==void 0&&(e.options.extrudePath=new El[i.type]().fromJSON(i)),new Mr(n,e.options)}}const N0={generateTopUV:function(s,e,t,n,i){const r=e[t*3],a=e[t*3+1],o=e[n*3],c=e[n*3+1],l=e[i*3],h=e[i*3+1];return[new ie(r,a),new ie(o,c),new ie(l,h)]},generateSideWallUV:function(s,e,t,n,i,r){const a=e[t*3],o=e[t*3+1],c=e[t*3+2],l=e[n*3],h=e[n*3+1],d=e[n*3+2],u=e[i*3],f=e[i*3+1],p=e[i*3+2],x=e[r*3],m=e[r*3+1],g=e[r*3+2];return Math.abs(o-h)<Math.abs(a-l)?[new ie(a,1-c),new ie(l,1-d),new ie(u,1-p),new ie(x,1-g)]:[new ie(o,1-c),new ie(h,1-d),new ie(f,1-p),new ie(m,1-g)]}};function L0(s,e,t){if(t.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){const r=s[n];t.shapes.push(r.uuid)}else t.shapes.push(s.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class Ds extends Et{constructor(e=[new ie(0,-.5),new ie(.5,0),new ie(0,.5)],t=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=at(i,0,Math.PI*2);const r=[],a=[],o=[],c=[],l=[],h=1/t,d=new k,u=new ie,f=new k,p=new k,x=new k;let m=0,g=0;for(let M=0;M<=e.length-1;M++)switch(M){case 0:m=e[M+1].x-e[M].x,g=e[M+1].y-e[M].y,f.x=g*1,f.y=-m,f.z=g*0,x.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:x.normalize(),c.push(x.x,x.y,x.z);break;default:m=e[M+1].x-e[M].x,g=e[M+1].y-e[M].y,f.x=g*1,f.y=-m,f.z=g*0,p.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),c.push(f.x,f.y,f.z),x.copy(p)}for(let M=0;M<=t;M++){const w=n+M*h*i,_=Math.sin(w),y=Math.cos(w);for(let b=0;b<=e.length-1;b++){d.x=e[b].x*_,d.y=e[b].y,d.z=e[b].x*y,a.push(d.x,d.y,d.z),u.x=M/t,u.y=b/(e.length-1),o.push(u.x,u.y);const v=c[3*b+0]*_,S=c[3*b+1],I=c[3*b+0]*y;l.push(v,S,I)}}for(let M=0;M<t;M++)for(let w=0;w<e.length-1;w++){const _=w+M*e.length,y=_,b=_+e.length,v=_+e.length+1,S=_+1;r.push(y,b,S),r.push(v,S,b)}this.setIndex(r),this.setAttribute("position",new et(a,3)),this.setAttribute("uv",new et(o,2)),this.setAttribute("normal",new et(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ds(e.points,e.segments,e.phiStart,e.phiLength)}}class kn extends Et{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};const r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(i),l=o+1,h=c+1,d=e/o,u=t/c,f=[],p=[],x=[],m=[];for(let g=0;g<h;g++){const M=g*u-a;for(let w=0;w<l;w++){const _=w*d-r;p.push(_,-M,0),x.push(0,0,1),m.push(w/o),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let M=0;M<o;M++){const w=M+l*g,_=M+l*(g+1),y=M+1+l*(g+1),b=M+1+l*g;f.push(w,_,b),f.push(_,y,b)}this.setIndex(f),this.setAttribute("position",new et(p,3)),this.setAttribute("normal",new et(x,3)),this.setAttribute("uv",new et(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new kn(e.width,e.height,e.widthSegments,e.heightSegments)}}class Ua extends Et{constructor(e=new Xi([new ie(0,.5),new ie(-.5,-.5),new ie(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};const n=[],i=[],r=[],a=[];let o=0,c=0;if(Array.isArray(e)===!1)l(e);else for(let h=0;h<e.length;h++)l(e[h]),this.addGroup(o,c,h),o+=c,c=0;this.setIndex(n),this.setAttribute("position",new et(i,3)),this.setAttribute("normal",new et(r,3)),this.setAttribute("uv",new et(a,2));function l(h){const d=i.length/3,u=h.extractPoints(t);let f=u.shape;const p=u.holes;oi.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,g=p.length;m<g;m++){const M=p[m];oi.isClockWise(M)===!0&&(p[m]=M.reverse())}const x=oi.triangulateShape(f,p);for(let m=0,g=p.length;m<g;m++){const M=p[m];f=f.concat(M)}for(let m=0,g=f.length;m<g;m++){const M=f[m];i.push(M.x,M.y,0),r.push(0,0,1),a.push(M.x,M.y)}for(let m=0,g=x.length;m<g;m++){const M=x[m],w=M[0]+d,_=M[1]+d,y=M[2]+d;n.push(w,_,y),c+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes;return I0(t,e)}static fromJSON(e,t){const n=[];for(let i=0,r=e.shapes.length;i<r;i++){const a=t[e.shapes[i]];n.push(a)}return new Ua(n,e.curveSegments)}}function I0(s,e){if(e.shapes=[],Array.isArray(s))for(let t=0,n=s.length;t<n;t++){const i=s[t];e.shapes.push(i.uuid)}else e.shapes.push(s.uuid);return e}class xn extends Et{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(a+o,Math.PI);let l=0;const h=[],d=new k,u=new k,f=[],p=[],x=[],m=[];for(let g=0;g<=n;g++){const M=[],w=g/n,_=a+w*o,y=e*Math.cos(_),b=Math.sqrt(e*e-y*y);let v=0;g===0&&a===0?v=.5/t:g===n&&c===Math.PI&&(v=-.5/t);for(let S=0;S<=t;S++){const I=S/t,C=i+I*r;d.x=-b*Math.cos(C),d.y=y,d.z=b*Math.sin(C),p.push(d.x,d.y,d.z),u.copy(d).normalize(),x.push(u.x,u.y,u.z),m.push(I+v,1-w),M.push(l++)}h.push(M)}for(let g=0;g<n;g++)for(let M=0;M<t;M++){const w=h[g][M+1],_=h[g][M],y=h[g+1][M],b=h[g+1][M+1];(g!==0||a>0)&&f.push(w,_,b),(g!==n-1||c<Math.PI)&&f.push(_,y,b)}this.setIndex(f),this.setAttribute("position",new et(p,3)),this.setAttribute("normal",new et(x,3)),this.setAttribute("uv",new et(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new xn(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class vn extends Et{constructor(e=1,t=.4,n=12,i=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),i=Math.floor(i);const c=[],l=[],h=[],d=[],u=new k,f=new k,p=new k;for(let x=0;x<=n;x++){const m=a+x/n*o;for(let g=0;g<=i;g++){const M=g/i*r;f.x=(e+t*Math.cos(m))*Math.cos(M),f.y=(e+t*Math.cos(m))*Math.sin(M),f.z=t*Math.sin(m),l.push(f.x,f.y,f.z),u.x=e*Math.cos(M),u.y=e*Math.sin(M),p.subVectors(f,u).normalize(),h.push(p.x,p.y,p.z),d.push(g/i),d.push(x/n)}}for(let x=1;x<=n;x++)for(let m=1;m<=i;m++){const g=(i+1)*x+m-1,M=(i+1)*(x-1)+m-1,w=(i+1)*(x-1)+m,_=(i+1)*x+m;c.push(g,M,_),c.push(M,w,_)}this.setIndex(c),this.setAttribute("position",new et(l,3)),this.setAttribute("normal",new et(h,3)),this.setAttribute("uv",new et(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new vn(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}}function Cs(s){const e={};for(const t in s){e[t]={};for(const n in s[t]){const i=s[t][n];if(ph(i))i.isRenderTargetTexture?($e("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone();else if(Array.isArray(i))if(ph(i[0])){const r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();e[t][n]=r}else e[t][n]=i.slice();else e[t][n]=i}}return e}function hn(s){const e={};for(let t=0;t<s.length;t++){const n=Cs(s[t]);for(const i in n)e[i]=n[i]}return e}function ph(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function D0(s){const e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function td(s){const e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ft.workingColorSpace}const vr={clone:Cs,merge:hn};var U0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,z0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class dn extends fi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=U0,this.fragmentShader=z0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Cs(e.uniforms),this.uniformsGroups=D0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const i=e.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=t[i.value]||null;break;case"c":this.uniforms[n].value=new Ke().setHex(i.value);break;case"v2":this.uniforms[n].value=new ie().fromArray(i.value);break;case"v3":this.uniforms[n].value=new k().fromArray(i.value);break;case"v4":this.uniforms[n].value=new Dt().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Ze().fromArray(i.value);break;case"m4":this.uniforms[n].value=new bt().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class nd extends dn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Ge extends fi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ke(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ke(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Aa,this.normalScale=new ie(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ui,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class F0 extends fi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ke(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ke(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Aa,this.normalScale=new ie(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ui,this.combine=Ul,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class k0 extends fi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=mf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class O0 extends fi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class rc extends jt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ke(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class id extends rc{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(jt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ke(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const Co=new bt,mh=new k,gh=new k;class sd{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ie(512,512),this.mapType=bn,this.map=null,this.mapPass=null,this.matrix=new bt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new fr,this._frameExtents=new ie(1,1),this._viewportCount=1,this._viewports=[new Dt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;mh.setFromMatrixPosition(e.matrixWorld),t.position.copy(mh),gh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(gh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,i){Co.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Co,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,c=i?i.x/r.x:0,l=i?i.y/r.y:0;e.coordinateSystem===dr||e.reversedDepth?t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),t.multiply(Co)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const ta=new k,na=new $i,Vn=new k;class rd extends jt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new bt,this.projectionMatrix=new bt,this.projectionMatrixInverse=new bt,this.coordinateSystem=Bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ta,na,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ta,na,Vn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){const i=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(ta,na,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ta,na,Vn.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}}const _i=new k,xh=new ie,vh=new ie;class mn extends rd{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Sl*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Qa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Sl*2*Math.atan(Math.tan(Qa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){_i.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(_i.x,_i.y).multiplyScalar(-e/_i.z),_i.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(_i.x,_i.y).multiplyScalar(-e/_i.z)}getViewSize(e,t){return this.getViewBounds(e,xh,vh),t.subVectors(vh,xh)}setViewOffset(e,t,n,i,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Qa*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*i/c,t-=a.offsetY*n/l,i*=a.width/c,n*=a.height/l}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class B0 extends sd{constructor(){super(new mn(90,1,.5,500)),this.isPointLightShadow=!0}}class Gi extends rc{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new B0}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}}class Xa extends rd{constructor(e=-1,t=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=i+t,c=i-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class G0 extends sd{constructor(){super(new Xa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ps extends rc{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(jt.DEFAULT_UP),this.updateMatrix(),this.target=new jt,this.shadow=new G0}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const ps=-90,ms=1;class ac extends jt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new mn(ps,ms,e,t);i.layers=this.layers,this.add(i);const r=new mn(ps,ms,e,t);r.layers=this.layers,this.add(r);const a=new mn(ps,ms,e,t);a.layers=this.layers,this.add(a);const o=new mn(ps,ms,e,t);o.layers=this.layers,this.add(o);const c=new mn(ps,ms,e,t);c.layers=this.layers,this.add(c);const l=new mn(ps,ms,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,r,a,o,c]=t;for(const l of t)this.remove(l);if(e===Bn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===dr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,c,l,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;const x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=x,e.setRenderTarget(n,5,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,u,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class H0 extends mn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}class V0{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=W0.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}}function W0(){this._document.hidden===!1&&this.reset()}function _h(s,e,t,n){const i=X0(n);switch(t){case Ru:return s*e;case Ha:return s*e/i.components*i.byteLength;case Xl:return s*e/i.components*i.byteLength;case Wi:return s*e*2/i.components*i.byteLength;case ql:return s*e*2/i.components*i.byteLength;case Cu:return s*e*3/i.components*i.byteLength;case jn:return s*e*4/i.components*i.byteLength;case jl:return s*e*4/i.components*i.byteLength;case fa:case pa:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case ma:case ga:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case jo:case $o:return Math.max(s,16)*Math.max(e,8)/4;case qo:case Yo:return Math.max(s,8)*Math.max(e,8)/2;case Ko:case Zo:case Qo:case el:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Jo:case Ea:case tl:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case nl:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case il:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case sl:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case rl:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case al:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case ol:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case ll:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case cl:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case hl:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case ul:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case dl:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case fl:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case pl:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case ml:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case gl:case xl:case vl:return Math.ceil(s/4)*Math.ceil(e/4)*16;case _l:case Ml:return Math.ceil(s/4)*Math.ceil(e/4)*8;case Ta:case yl:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function X0(s){switch(s){case bn:case wu:return{byteLength:1,components:1};case ur:case Eu:case fn:return{byteLength:2,components:1};case Vl:case Wl:return{byteLength:2,components:4};case Yn:case Hl:case wn:return{byteLength:4,components:1};case Tu:case Au:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Dl}}));typeof window<"u"&&(window.__THREE__?$e("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Dl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function ad(){let s=null,e=!1,t=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),t(r,a)}return{start:function(){e!==!0&&t!==null&&s!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function q0(s){const e=new WeakMap;function t(c,l){const h=c.array,d=c.usage,u=h.byteLength,f=s.createBuffer();s.bindBuffer(l,f),s.bufferData(l,h,d),c.onUploadCallback();let p;if(h instanceof Float32Array)p=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=s.HALF_FLOAT;else if(h instanceof Uint16Array)p=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=s.SHORT;else if(h instanceof Uint32Array)p=s.UNSIGNED_INT;else if(h instanceof Int32Array)p=s.INT;else if(h instanceof Int8Array)p=s.BYTE;else if(h instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:u}}function n(c,l,h){const d=l.array,u=l.updateRanges;if(s.bindBuffer(h,c),u.length===0)s.bufferSubData(h,0,d);else{u.sort(i);let f=0;for(let p=1;p<u.length;p++){const x=u[f],m=u[p];m.start<=x.start+x.count+1?x.count=Math.max(x.count,m.start+m.count-x.start):(++f,u[f]=m)}u.length=f+1;for(let p=0,x=u.length;p<x;p++){const m=u[p];s.bufferSubData(h,m.start*d.BYTES_PER_ELEMENT,d,m.start,m.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);const l=e.get(c);l&&(s.deleteBuffer(l.buffer),e.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){const d=e.get(c);(!d||d.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}const h=e.get(c);if(h===void 0)e.set(c,t(c,l));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,c,l),h.version=c.version}}return{get:r,remove:a,update:o}}var j0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Y0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,$0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,K0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Z0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,J0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Q0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,ep=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,tp=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,np=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ip=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,sp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,rp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,ap=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,op=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,lp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,cp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,up=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,dp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,fp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,pp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,mp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,gp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,xp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,vp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,_p=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Mp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,yp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Sp="gl_FragColor = linearToOutputTexel( gl_FragColor );",bp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,wp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Ep=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Tp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Ap=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Rp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Cp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Pp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Np=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Lp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ip=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Dp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Up=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,zp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Fp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,kp=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Op=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Bp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Gp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Hp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Vp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Wp=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Xp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,qp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,jp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Yp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,$p=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Kp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Zp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Qp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,em=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,tm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,nm=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,im=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,am=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,om=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,cm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,um=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,dm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,mm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,gm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,xm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,vm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,_m=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Mm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ym=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Sm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,wm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Em=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Tm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Am=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Rm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Cm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Pm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Nm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Lm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Im=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Dm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Um=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,zm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Fm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,km=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Om=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Bm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Gm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Hm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Vm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Xm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const qm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,jm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ym=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$m=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Km=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Zm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Qm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,eg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,tg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,ng=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ig=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,rg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ag=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,og=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,cg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ug=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,fg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,pg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,xg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_g=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,yg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Sg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,wg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Eg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,st={alphahash_fragment:j0,alphahash_pars_fragment:Y0,alphamap_fragment:$0,alphamap_pars_fragment:K0,alphatest_fragment:Z0,alphatest_pars_fragment:J0,aomap_fragment:Q0,aomap_pars_fragment:ep,batching_pars_vertex:tp,batching_vertex:np,begin_vertex:ip,beginnormal_vertex:sp,bsdfs:rp,iridescence_fragment:ap,bumpmap_pars_fragment:op,clipping_planes_fragment:lp,clipping_planes_pars_fragment:cp,clipping_planes_pars_vertex:hp,clipping_planes_vertex:up,color_fragment:dp,color_pars_fragment:fp,color_pars_vertex:pp,color_vertex:mp,common:gp,defaultnormal_vertex:xp,displacementmap_pars_vertex:vp,displacementmap_vertex:_p,emissivemap_fragment:Mp,emissivemap_pars_fragment:yp,colorspace_fragment:Sp,colorspace_pars_fragment:bp,envmap_fragment:wp,envmap_common_pars_fragment:Ep,envmap_pars_fragment:Tp,envmap_pars_vertex:Ap,envmap_physical_pars_fragment:kp,envmap_vertex:Rp,fog_vertex:Cp,fog_pars_vertex:Pp,fog_fragment:Np,fog_pars_fragment:Lp,gradientmap_pars_fragment:Ip,lightmap_pars_fragment:Dp,lights_lambert_fragment:Up,lights_lambert_pars_fragment:zp,lights_pars_begin:Fp,lights_toon_fragment:Op,lights_toon_pars_fragment:Bp,lights_phong_fragment:Gp,lights_phong_pars_fragment:Hp,lights_physical_fragment:Vp,lights_physical_pars_fragment:Wp,lights_fragment_begin:Xp,lights_fragment_maps:qp,lights_fragment_end:jp,lightprobes_pars_fragment:Yp,logdepthbuf_fragment:$p,logdepthbuf_pars_fragment:Kp,logdepthbuf_pars_vertex:Zp,logdepthbuf_vertex:Jp,map_fragment:Qp,map_pars_fragment:em,map_particle_fragment:tm,map_particle_pars_fragment:nm,metalnessmap_fragment:im,metalnessmap_pars_fragment:sm,morphinstance_vertex:rm,morphcolor_vertex:am,morphnormal_vertex:om,morphtarget_pars_vertex:lm,morphtarget_vertex:cm,normal_fragment_begin:hm,normal_fragment_maps:um,normal_pars_fragment:dm,normal_pars_vertex:fm,normal_vertex:pm,normalmap_pars_fragment:mm,clearcoat_normal_fragment_begin:gm,clearcoat_normal_fragment_maps:xm,clearcoat_pars_fragment:vm,iridescence_pars_fragment:_m,opaque_fragment:Mm,packing:ym,premultiplied_alpha_fragment:Sm,project_vertex:bm,dithering_fragment:wm,dithering_pars_fragment:Em,roughnessmap_fragment:Tm,roughnessmap_pars_fragment:Am,shadowmap_pars_fragment:Rm,shadowmap_pars_vertex:Cm,shadowmap_vertex:Pm,shadowmask_pars_fragment:Nm,skinbase_vertex:Lm,skinning_pars_vertex:Im,skinning_vertex:Dm,skinnormal_vertex:Um,specularmap_fragment:zm,specularmap_pars_fragment:Fm,tonemapping_fragment:km,tonemapping_pars_fragment:Om,transmission_fragment:Bm,transmission_pars_fragment:Gm,uv_pars_fragment:Hm,uv_pars_vertex:Vm,uv_vertex:Wm,worldpos_vertex:Xm,background_vert:qm,background_frag:jm,backgroundCube_vert:Ym,backgroundCube_frag:$m,cube_vert:Km,cube_frag:Zm,depth_vert:Jm,depth_frag:Qm,distance_vert:eg,distance_frag:tg,equirect_vert:ng,equirect_frag:ig,linedashed_vert:sg,linedashed_frag:rg,meshbasic_vert:ag,meshbasic_frag:og,meshlambert_vert:lg,meshlambert_frag:cg,meshmatcap_vert:hg,meshmatcap_frag:ug,meshnormal_vert:dg,meshnormal_frag:fg,meshphong_vert:pg,meshphong_frag:mg,meshphysical_vert:gg,meshphysical_frag:xg,meshtoon_vert:vg,meshtoon_frag:_g,points_vert:Mg,points_frag:yg,shadow_vert:Sg,shadow_frag:bg,sprite_vert:wg,sprite_frag:Eg};class oc extends pn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Xu(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new pi(5,5,5),r=new dn({name:"CubemapFromEquirect",uniforms:Cs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Jt,blending:ki});r.uniforms.tEquirect.value=t;const a=new me(i,r),o=t.minFilter;return t.minFilter===ws&&(t.minFilter=un),new ac(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(r)}}class od{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new ac(1,10,null),this._boxMesh=new me(new pi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===Ai||e.mapping===Vi?(this._cubemapMaterial===null&&(this._cubemapMaterial=yh(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Mh(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){const i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=yh(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Mh(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function za(s,e,t){return new oc(s,{minFilter:ws,generateMipmaps:e,type:fn,colorSpace:Ra,depthBuffer:t})}function Us(s,e,t){return new dn({name:s,uniforms:e,vertexShader:st.cube_vert,fragmentShader:t,side:Jt,blending:ki,depthTest:!1,depthWrite:!1})}function Mh(s){return Us(s+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function yh(s){return Us(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const Tg=256,Sh=256,Ag=512;class Rg{constructor(e){this._cubeMapGenerator=new od(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){const i=t*9-1,r=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,a=Math.min(Math.max(bl(6/r),16),Tg),o=Math.min(2*a,Sh),c=2/o,l=2/a,h=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=za(a,!1,!1),n.texture.minFilter=un);const d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=Cg());const u=this._blurMaterial.uniforms;return u.envMap.value=d.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(d.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*h/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,i=e.mapping===Ai||e.mapping===Vi?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(bl(i),Sh),Ag);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=za(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function Cg(){return Us("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}const Re={common:{diffuse:{value:new Ke(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ze}},envmap:{envMap:{value:null},envMapRotation:{value:new Ze},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ze},normalScale:{value:new ie(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ke(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ke(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0},uvTransform:{value:new Ze}},sprite:{diffuse:{value:new Ke(16777215)},opacity:{value:1},center:{value:new ie(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}}},qn={basic:{uniforms:hn([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.fog]),vertexShader:st.meshbasic_vert,fragmentShader:st.meshbasic_frag},lambert:{uniforms:hn([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,Re.lights,{emissive:{value:new Ke(0)},envMapIntensity:{value:1}}]),vertexShader:st.meshlambert_vert,fragmentShader:st.meshlambert_frag},phong:{uniforms:hn([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,Re.lights,{emissive:{value:new Ke(0)},specular:{value:new Ke(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:st.meshphong_vert,fragmentShader:st.meshphong_frag},standard:{uniforms:hn([Re.common,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.roughnessmap,Re.metalnessmap,Re.fog,Re.lights,{emissive:{value:new Ke(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag},toon:{uniforms:hn([Re.common,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.gradientmap,Re.fog,Re.lights,{emissive:{value:new Ke(0)}}]),vertexShader:st.meshtoon_vert,fragmentShader:st.meshtoon_frag},matcap:{uniforms:hn([Re.common,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,{matcap:{value:null}}]),vertexShader:st.meshmatcap_vert,fragmentShader:st.meshmatcap_frag},points:{uniforms:hn([Re.points,Re.fog]),vertexShader:st.points_vert,fragmentShader:st.points_frag},dashed:{uniforms:hn([Re.common,Re.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:st.linedashed_vert,fragmentShader:st.linedashed_frag},depth:{uniforms:hn([Re.common,Re.displacementmap]),vertexShader:st.depth_vert,fragmentShader:st.depth_frag},normal:{uniforms:hn([Re.common,Re.bumpmap,Re.normalmap,Re.displacementmap,{opacity:{value:1}}]),vertexShader:st.meshnormal_vert,fragmentShader:st.meshnormal_frag},sprite:{uniforms:hn([Re.sprite,Re.fog]),vertexShader:st.sprite_vert,fragmentShader:st.sprite_frag},background:{uniforms:{uvTransform:{value:new Ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:st.background_vert,fragmentShader:st.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ze}},vertexShader:st.backgroundCube_vert,fragmentShader:st.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:st.cube_vert,fragmentShader:st.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:st.equirect_vert,fragmentShader:st.equirect_frag},distance:{uniforms:hn([Re.common,Re.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:st.distance_vert,fragmentShader:st.distance_frag},shadow:{uniforms:hn([Re.lights,Re.fog,{color:{value:new Ke(0)},opacity:{value:1}}]),vertexShader:st.shadow_vert,fragmentShader:st.shadow_frag}};qn.physical={uniforms:hn([qn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ze},clearcoatNormalScale:{value:new ie(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ze},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ze},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ze},sheen:{value:0},sheenColor:{value:new Ke(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ze},transmissionSamplerSize:{value:new ie},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ze},attenuationDistance:{value:0},attenuationColor:{value:new Ke(0)},specularColor:{value:new Ke(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ze},anisotropyVector:{value:new ie},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ze}}]),vertexShader:st.meshphysical_vert,fragmentShader:st.meshphysical_frag};const ia={r:0,b:0,g:0},Pg=new bt,ld=new Ze;ld.set(-1,0,0,0,1,0,0,0,1);function Ng(s,e,t,n,i,r){const a=new Ke(0);let o=i===!0?0:1,c,l,h=null,d=0,u=null,f=new WeakMap,p=null;function x(y){let b=y.isScene===!0?y.background:null;if(b&&b.isTexture){const v=b.mapping;(v===Ai||v===Vi||v===ua||v===da)&&y.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=m(y):b=e.get(b)}return b}function m(y){const b=y.background;let v=f.get(y);v===void 0&&(v={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){v.texture.removeEventListener("dispose",v.onTextureDispose),v.texture=null,v.renderTarget.dispose(),v.renderTarget=null}},f.set(y,v));const S=y.backgroundBlurriness;if(v.texture!==b||v.version!==b.pmremVersion||v.blurriness!==S){const I=b.image;if(!(I&&(b.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;p===null&&(p=new Rg(s)),v.renderTarget=p.fromTexture(b,S,v.renderTarget),v.texture!==b&&(v.texture!==null&&v.texture.removeEventListener("dispose",v.onTextureDispose),b.addEventListener("dispose",v.onTextureDispose),v.texture=b),v.version=b.pmremVersion,v.blurriness=S}return v.renderTarget.texture}function g(y){let b=!1;const v=x(y);v===null?w(a,o):v&&v.isColor&&(w(v,1),b=!0);const S=s.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(s.autoClear||b)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function M(y,b){const v=x(b);v&&v.isCubeTexture?(l===void 0&&(l=new me(new pi(1,1,1),new dn({name:"BackgroundCubeMaterial",uniforms:Cs(qn.backgroundCube.uniforms),vertexShader:qn.backgroundCube.vertexShader,fragmentShader:qn.backgroundCube.fragmentShader,side:Jt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(S,I,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=v,l.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Pg.makeRotationFromEuler(b.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ld),l.material.toneMapped=ft.getTransfer(v.colorSpace)!==wt,(h!==v||d!==v.version||u!==s.toneMapping)&&(l.material.needsUpdate=!0,h=v,d=v.version,u=s.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new me(new kn(2,2),new dn({name:"BackgroundMaterial",uniforms:Cs(qn.background.uniforms),vertexShader:qn.background.vertexShader,fragmentShader:qn.background.fragmentShader,side:Hi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=ft.getTransfer(v.colorSpace)!==wt,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||d!==v.version||u!==s.toneMapping)&&(c.material.needsUpdate=!0,h=v,d=v.version,u=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function w(y,b){y.getRGB(ia,td(s)),t.buffers.color.setClear(ia.r,ia.g,ia.b,b,r)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(y,b=1){a.set(y),o=b,w(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,w(a,o)},render:g,addToRenderList:M,dispose:_}}function Lg(s,e){const t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null);let r=i,a=!1;function o(D,U,T,N,F){let H=!1;const V=d(D,N,T,U);r!==V&&(r=V,l(r.object)),H=f(D,N,T,F),H&&p(D,N,T,F),F!==null&&e.update(F,s.ELEMENT_ARRAY_BUFFER),(H||a)&&(a=!1,_(D,U,T,N),F!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(F).buffer))}function c(){return s.createVertexArray()}function l(D){return s.bindVertexArray(D)}function h(D){return s.deleteVertexArray(D)}function d(D,U,T,N){const F=N.wireframe===!0;let H=n[U.id];H===void 0&&(H={},n[U.id]=H);const V=D.isInstancedMesh===!0?D.id:0;let Q=H[V];Q===void 0&&(Q={},H[V]=Q);let j=Q[T.id];j===void 0&&(j={},Q[T.id]=j);let J=j[F];return J===void 0&&(J=u(c()),j[F]=J),J}function u(D){const U=[],T=[],N=[];for(let F=0;F<t;F++)U[F]=0,T[F]=0,N[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:T,attributeDivisors:N,object:D,attributes:{},index:null}}function f(D,U,T,N){const F=r.attributes,H=U.attributes;let V=0;const Q=T.getAttributes();for(const j in Q)if(Q[j].location>=0){const ue=F[j];let oe=H[j];if(oe===void 0&&(j==="instanceMatrix"&&D.instanceMatrix&&(oe=D.instanceMatrix),j==="instanceColor"&&D.instanceColor&&(oe=D.instanceColor)),ue===void 0||ue.attribute!==oe||oe&&ue.data!==oe.data)return!0;V++}return r.attributesNum!==V||r.index!==N}function p(D,U,T,N){const F={},H=U.attributes;let V=0;const Q=T.getAttributes();for(const j in Q)if(Q[j].location>=0){let ue=H[j];ue===void 0&&(j==="instanceMatrix"&&D.instanceMatrix&&(ue=D.instanceMatrix),j==="instanceColor"&&D.instanceColor&&(ue=D.instanceColor));const oe={};oe.attribute=ue,ue&&ue.data&&(oe.data=ue.data),F[j]=oe,V++}r.attributes=F,r.attributesNum=V,r.index=N}function x(){const D=r.newAttributes;for(let U=0,T=D.length;U<T;U++)D[U]=0}function m(D){g(D,0)}function g(D,U){const T=r.newAttributes,N=r.enabledAttributes,F=r.attributeDivisors;T[D]=1,N[D]===0&&(s.enableVertexAttribArray(D),N[D]=1),F[D]!==U&&(s.vertexAttribDivisor(D,U),F[D]=U)}function M(){const D=r.newAttributes,U=r.enabledAttributes;for(let T=0,N=U.length;T<N;T++)U[T]!==D[T]&&(s.disableVertexAttribArray(T),U[T]=0)}function w(D,U,T,N,F,H,V){V===!0?s.vertexAttribIPointer(D,U,T,F,H):s.vertexAttribPointer(D,U,T,N,F,H)}function _(D,U,T,N){x();const F=N.attributes,H=T.getAttributes(),V=U.defaultAttributeValues;for(const Q in H){const j=H[Q];if(j.location>=0){let J=F[Q];if(J===void 0&&(Q==="instanceMatrix"&&D.instanceMatrix&&(J=D.instanceMatrix),Q==="instanceColor"&&D.instanceColor&&(J=D.instanceColor)),J!==void 0){const ue=J.normalized,oe=J.itemSize,K=e.get(J);if(K===void 0)continue;const $=K.buffer,de=K.type,Pe=K.bytesPerElement,He=de===s.INT||de===s.UNSIGNED_INT||J.gpuType===Hl;if(J.isInterleavedBufferAttribute){const Ee=J.data,Ve=Ee.isInterleavedBuffer===!0?Ee.stride:Ee.itemSize,Nt=J.offset;if(Ee.isInstancedInterleavedBuffer||Ee.isInstancedBufferAttribute){for(let We=0;We<j.locationSize;We++)g(j.location+We,Ee.meshPerAttribute);D.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=Ee.meshPerAttribute*Ee.count)}else for(let We=0;We<j.locationSize;We++)m(j.location+We);s.bindBuffer(s.ARRAY_BUFFER,$);for(let We=0;We<j.locationSize;We++)w(j.location+We,oe/j.locationSize,de,ue,Ve*Pe,(Nt+oe/j.locationSize*We)*Pe,He)}else{if(J.isInstancedBufferAttribute){for(let Ee=0;Ee<j.locationSize;Ee++)g(j.location+Ee,J.meshPerAttribute);D.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let Ee=0;Ee<j.locationSize;Ee++)m(j.location+Ee);s.bindBuffer(s.ARRAY_BUFFER,$);for(let Ee=0;Ee<j.locationSize;Ee++)w(j.location+Ee,oe/j.locationSize,de,ue,oe*Pe,oe/j.locationSize*Ee*Pe,He)}}else if(V!==void 0){const ue=V[Q];if(ue!==void 0)switch(ue.length){case 2:s.vertexAttrib2fv(j.location,ue);break;case 3:s.vertexAttrib3fv(j.location,ue);break;case 4:s.vertexAttrib4fv(j.location,ue);break;default:s.vertexAttrib1fv(j.location,ue)}}}}M()}function y(){I();for(const D in n){const U=n[D];for(const T in U){const N=U[T];for(const F in N){const H=N[F];for(const V in H)h(H[V].object),delete H[V];delete N[F]}}delete n[D]}}function b(D){if(n[D.id]===void 0)return;const U=n[D.id];for(const T in U){const N=U[T];for(const F in N){const H=N[F];for(const V in H)h(H[V].object),delete H[V];delete N[F]}}delete n[D.id]}function v(D){for(const U in n){const T=n[U];for(const N in T){const F=T[N];if(F[D.id]===void 0)continue;const H=F[D.id];for(const V in H)h(H[V].object),delete H[V];delete F[D.id]}}}function S(D){for(const U in n){const T=n[U],N=D.isInstancedMesh===!0?D.id:0,F=T[N];if(F!==void 0){for(const H in F){const V=F[H];for(const Q in V)h(V[Q].object),delete V[Q];delete F[H]}delete T[N],Object.keys(T).length===0&&delete n[U]}}}function I(){C(),a=!0,r!==i&&(r=i,l(r.object))}function C(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:I,resetDefaultState:C,dispose:y,releaseStatesOfGeometry:b,releaseStatesOfObject:S,releaseStatesOfProgram:v,initAttributes:x,enableAttribute:m,disableUnusedAttributes:M}}function Ig(s,e,t){let n;function i(c){n=c}function r(c,l){s.drawArrays(n,c,l),t.update(l,n,1)}function a(c,l,h){h!==0&&(s.drawArraysInstanced(n,c,l,h),t.update(l,n,h))}function o(c,l,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let u=0;for(let f=0;f<h;f++)u+=l[f];t.update(u,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Dg(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const v=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(v){return!(v!==jn&&n.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){const S=v===fn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(v!==bn&&v!==wn&&!S&&n.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function c(v){if(v==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const h=c(l);h!==l&&($e("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&$e("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&$e("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),M=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),w=s.getParameter(s.MAX_VARYING_VECTORS),_=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),y=s.getParameter(s.MAX_SAMPLES),b=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:M,maxVaryings:w,maxFragmentUniforms:_,maxSamples:y,samples:b}}function Ug(s){const e=this;let t=null,n=0,i=!1,r=!1;const a=new bi,o=new Ze,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){const f=d.length!==0||u||n!==0||i;return i=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,f){const p=d.clippingPlanes,x=d.clipIntersection,m=d.clipShadows,g=s.get(d);if(!i||p===null||p.length===0||r&&!m)r?h(null):l();else{const M=r?0:n,w=M*4;let _=g.clippingState||null;c.value=_,_=h(p,u,w,f);for(let y=0;y!==w;++y)_[y]=t[y];g.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,u,f,p){const x=d!==null?d.length:0;let m=null;if(x!==0){if(m=c.value,p!==!0||m===null){const g=f+x*4,M=u.matrixWorldInverse;o.getNormalMatrix(M),(m===null||m.length<g)&&(m=new Float32Array(g));for(let w=0,_=f;w!==x;++w,_+=4)a.copy(d[w]).applyMatrix4(M,o),a.normal.toArray(m,_),m[_+3]=a.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}const bh=256,zg=3,Fg=20,cd=256,hd=16,kg=3,Og=new k,Bg=new Ke;class ji{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new od(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,i=100,r={}){const{size:a=256,position:o=Og}=r,c=this._renderer;this._setSize(a);const l=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);const d=c.autoClear,u=c.autoClearColor,f=c.autoClearDepth,p=c.autoClearStencil,x=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,x===null&&(e.background=c.getClearColor(Bg));const m=new ac(n,i,h);return m.position.copy(o),m.update(c,e),c.autoClear=d,c.autoClearColor=u,c.autoClearDepth=f,c.autoClearStencil=p,e.background=x,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(bh,bl(e))}_fromTexture(e,t){e.mapping===Ai||e.mapping===Vi?this._setSize(e.image.length===0?bh:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=za(e,!1,!1),n=Math.log2(e)-zg;for(let i=0;i<=n;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=za(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Gg(),this._integrationMaterial=Hg());const t=this._cubeSize,n=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/hd);for(let a=0;a<=n;a++){const o=ji.lodToRoughness(a,n);if(a>n-kg)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const c=o>0?Math.log2(t)+.5*Math.log2(6/(cd*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=c,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Vg());const n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),i.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}}function Gg(){return Us("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${cd}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Hg(){return Us("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:hd}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Vg(){return Us("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Fg}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Wg(s){let e=new WeakMap,t=new WeakMap,n=null;function i(u,f=!1){return u==null?null:f?a(u):r(u)}function r(u){if(u&&u.isTexture){const f=u.mapping;if(f===ua||f===da)if(e.has(u)){const p=e.get(u).texture;return o(p,u.mapping)}else{const p=u.image;if(p&&p.height>0){const x=new oc(p.height);return x.fromEquirectangularTexture(s,u),e.set(u,x),u.addEventListener("dispose",l),o(x.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){const f=u.mapping,p=f===ua||f===da,x=f===Ai||f===Vi;if(p||x){let m=t.get(u);const g=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new ji(s)),m=p?n.fromEquirectangular(u,m):n.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),m.texture;if(m!==void 0)return m.texture;{const M=u.image;return p&&M&&M.height>0||x&&M&&c(M)?(n===null&&(n=new ji(s)),m=p?n.fromEquirectangular(u):n.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function o(u,f){return f===ua?u.mapping=Ai:f===da&&(u.mapping=Vi),u}function c(u){let f=0;const p=6;for(let x=0;x<p;x++)u[x]!==void 0&&f++;return f===p}function l(u){const f=u.target;f.removeEventListener("dispose",l);const p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(u){const f=u.target;f.removeEventListener("dispose",h);const p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function d(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:d}}function Xg(s){const e={};function t(n){if(e[n]!==void 0)return e[n];const i=s.getExtension(n);return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const i=t(n);return i===null&&ai("WebGLRenderer: "+n+" extension not supported."),i}}}function qg(s,e,t,n){const i={},r=new WeakMap,a=new FinalizationRegistry(p=>delete i[p]);function o(p){c(p.target)}function c(p){p.index!==null&&e.remove(p.index);for(const m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete i[p.id],a.unregister(p);const x=r.get(p);x&&(e.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function l(p,x){return i[x.id]!==void 0||(x.addEventListener("dispose",o),i[x.id]=new WeakRef(x),a.register(x,x.id,x),t.memory.geometries++),x}function h(p){const x=p.attributes;for(const m in x)e.update(x[m],s.ARRAY_BUFFER)}function d(p){const x=p.index,m=p.attributes.position;let g=0;if(m===void 0)return;const M=x!==null?x.count:m.count-1,w=m.count>=65535?Gu:Bu,_=new w(Math.ceil(M/3)*6,1),y=_.array;if(x!==null){const v=x.array;g=x.version;for(let S=0,I=0;S<M;S+=3){const C=v[S+0],D=v[S+1],U=v[S+2];y[I++]=C,y[I++]=D,y[I++]=D,y[I++]=U,y[I++]=U,y[I++]=C}}else{g=m.version;for(let v=0,S=0;v<M;v+=3){const I=v+0,C=v+1,D=v+2;y[S++]=I,y[S++]=C,y[S++]=C,y[S++]=D,y[S++]=D,y[S++]=I}}_.version=g;const b=r.get(p);b&&e.remove(b),r.set(p,_)}function u(p){const x=r.get(p);if(x){const m=p.index;m!==null&&x.version<m.version&&d(p)}else d(p);return r.get(p)}function f(){for(const p in i){const x=i[p].deref();x!==void 0&&c(x)}}return{get:l,update:h,getWireframeAttribute:u,dispose:f}}function jg(s,e,t){let n;function i(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,u){s.drawElements(n,u,r,d*a),t.update(u,n,1)}function l(d,u,f){f!==0&&(s.drawElementsInstanced(n,u,r,d*a,f),t.update(u,n,f))}function h(d,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,f);let x=0;for(let m=0;m<f;m++)x+=u[m];t.update(x,n,1)}this.setMode=i,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function Yg(s){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case s.TRIANGLES:t.triangles+=o*(r/3);break;case s.LINES:t.lines+=o*(r/2);break;case s.LINE_STRIP:t.lines+=o*(r-1);break;case s.LINE_LOOP:t.lines+=o*r;break;case s.POINTS:t.points+=o*r;break;default:vt("WebGLInfo: Unknown draw mode:",a);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function $g(s,e,t){const n=new WeakMap,i=new Dt;function r(a,o,c){const l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0;let u=n.get(o);if(u===void 0||u.count!==d){let I=function(){v.dispose(),n.delete(o),o.removeEventListener("dispose",I)};u!==void 0&&u.texture.dispose();const f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let w=0;f===!0&&(w=1),p===!0&&(w=2),x===!0&&(w=3);let _=o.attributes.position.count*w,y=1;_>e.maxTextureSize&&(y=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);const b=new Float32Array(_*y*4*d),v=new Fu(b,_,y,d);v.type=wn,v.needsUpdate=!0;const S=w*4;for(let C=0;C<d;C++){const D=m[C],U=g[C],T=M[C],N=_*y*4*C;for(let F=0;F<D.count;F++){const H=F*S;f===!0&&(i.fromBufferAttribute(D,F),b[N+H+0]=i.x,b[N+H+1]=i.y,b[N+H+2]=i.z,b[N+H+3]=0),p===!0&&(i.fromBufferAttribute(U,F),b[N+H+4]=i.x,b[N+H+5]=i.y,b[N+H+6]=i.z,b[N+H+7]=0),x===!0&&(i.fromBufferAttribute(T,F),b[N+H+8]=i.x,b[N+H+9]=i.y,b[N+H+10]=i.z,b[N+H+11]=T.itemSize===4?i.w:1)}}u={count:d,texture:v,size:new ie(_,y)},n.set(o,u),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(s,"morphTexture",a.morphTexture,t);else{let f=0;for(let x=0;x<l.length;x++)f+=l[x];const p=o.morphTargetsRelative?1:1-f;c.getUniforms().setValue(s,"morphTargetBaseInfluence",p),c.getUniforms().setValue(s,"morphTargetInfluences",l)}c.getUniforms().setValue(s,"morphTargetsTexture",u.texture,t),c.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function Kg(s,e,t,n,i){let r=new WeakMap;function a(l){const h=i.render.frame,d=l.geometry,u=e.get(l,d);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(t.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,s.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){const f=l.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return u}function o(){r=new WeakMap}function c(l){const h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}const Zg={[zl]:"LINEAR_TONE_MAPPING",[Fl]:"REINHARD_TONE_MAPPING",[kl]:"CINEON_TONE_MAPPING",[Is]:"ACES_FILMIC_TONE_MAPPING",[Bl]:"AGX_TONE_MAPPING",[Gl]:"NEUTRAL_TONE_MAPPING",[Ol]:"CUSTOM_TONE_MAPPING"};function Jg(s,e,t,n,i,r){const a=new pn(e,t,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,c=null,l=null;const h=new Et;h.setAttribute("position",new et([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new et([0,2,0,0,2,0],2));const d=new nd({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new me(h,d),f=new Xa(-1,1,1,-1,0,1);let p=null,x=null,m=!1,g,M=null,w=[],_=!1,y=performance.now();this.setSize=function(b,v){a.setSize(b,v),o!==null&&o.setSize(b,v),c!==null&&c.setSize(b,v);for(let S=0;S<w.length;S++){const I=w[S];I.setSize&&I.setSize(b,v)}},this.setEffects=function(b){w=b,_=w.length>0&&w[0].isRenderPass===!0;const v=a.width,S=a.height;w.length>0&&o===null&&(o=new pn(v,S,{type:fn,depthBuffer:!1,stencilBuffer:!1}),c=new pn(v,S,{type:fn,depthBuffer:!1,stencilBuffer:!1}));const I=i===!0&&w.some(C=>C.needsDepthTexture===!0);I!==(a.depthTexture!==null)&&(I===!0&&l===null&&(l=new As(v,S),r===!0&&(l.format=ti,l.type=Es)),a.dispose(),a.depthTexture=I?l:null,a.resolveDepthBuffer=I,a.storeMultisampledDepthBuffer=I);for(let C=0;C<w.length;C++){const D=w[C];D.setSize&&D.setSize(v,S),I&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(l)}},this.begin=function(b,v){if(m||b.toneMapping===li&&w.length===0)return!1;if(M=v,v!==null){const S=v.width,I=v.height;(a.width!==S||a.height!==I)&&this.setSize(S,I)}return _===!1&&b.setRenderTarget(a),g=b.toneMapping,b.toneMapping=li,!0},this.hasRenderPass=function(){return _},this.end=function(b){b.toneMapping=g,m=!0;const v=performance.now(),S=(v-y)/1e3;y=v;let I=a,C=o;for(let D=0;D<w.length;D++){const U=w[D];U.enabled!==!1&&(U.render(b,C,I,S),U.needsSwap!==!1&&(I=C,C=C===o?c:o))}if(p!==b.outputColorSpace||x!==b.toneMapping){p=b.outputColorSpace,x=b.toneMapping,d.defines={},ft.getTransfer(p)===wt&&(d.defines.SRGB_TRANSFER="");const D=Zg[x];D&&(d.defines[D]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=I.texture,b.setRenderTarget(M),b.render(u,f),M=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),h.dispose(),d.dispose()}}const ud=new an,dd=new As(1,1),fd=new qu(1),pd=new Fu,md=new If,gd=new Xu,wh=[],Eh=[],Th=new Float32Array(16),Ah=new Float32Array(9),Rh=new Float32Array(4);function zs(s,e,t){const n=s[0];if(n<=0||n>0)return s;const i=e*t;let r=wh[i];if(r===void 0&&(r=new Float32Array(i),wh[i]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,s[a].toArray(r,o)}return r}function Yt(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function $t(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function qa(s,e){let t=Eh[e];t===void 0&&(t=new Int32Array(e),Eh[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function Qg(s,e){const t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function ex(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;s.uniform2fv(this.addr,e),$t(t,e)}}function tx(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Yt(t,e))return;s.uniform3fv(this.addr,e),$t(t,e)}}function nx(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;s.uniform4fv(this.addr,e),$t(t,e)}}function ix(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(Yt(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),$t(t,e)}else{if(Yt(t,n))return;Rh.set(n),s.uniformMatrix2fv(this.addr,!1,Rh),$t(t,n)}}function sx(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(Yt(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),$t(t,e)}else{if(Yt(t,n))return;Ah.set(n),s.uniformMatrix3fv(this.addr,!1,Ah),$t(t,n)}}function rx(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(Yt(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),$t(t,e)}else{if(Yt(t,n))return;Th.set(n),s.uniformMatrix4fv(this.addr,!1,Th),$t(t,n)}}function ax(s,e){const t=this.cache;e=Number(e),t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function ox(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;s.uniform2iv(this.addr,e),$t(t,e)}}function lx(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Yt(t,e))return;s.uniform3iv(this.addr,e),$t(t,e)}}function cx(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;s.uniform4iv(this.addr,e),$t(t,e)}}function hx(s,e){const t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function ux(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;s.uniform2uiv(this.addr,e),$t(t,e)}}function dx(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Yt(t,e))return;s.uniform3uiv(this.addr,e),$t(t,e)}}function fx(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;s.uniform4uiv(this.addr,e),$t(t,e)}}function ja(s){return s.version===0&&(s.compareFunction=Lu,s.needsUpdate=!0),s}function px(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=ja(dd):r=ud,t.setTexture2D(e||r,i)}function mx(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||md,i)}function gx(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=ja(fd):r=gd,t.setTextureCube(e||r,i)}function xx(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||pd,i)}function vx(s){switch(s){case 5126:return Qg;case 35664:return ex;case 35665:return tx;case 35666:return nx;case 35674:return ix;case 35675:return sx;case 35676:return rx;case 5124:case 35670:return ax;case 35667:case 35671:return ox;case 35668:case 35672:return lx;case 35669:case 35673:return cx;case 5125:return hx;case 36294:return ux;case 36295:return dx;case 36296:return fx;case 35678:case 36198:case 36298:case 36306:case 35682:return px;case 35679:case 36299:case 36307:return mx;case 35680:case 36300:case 36308:case 36293:return gx;case 36289:case 36303:case 36311:case 36292:return xx}}function _x(s,e){s.uniform1fv(this.addr,e)}function Mx(s,e){const t=zs(e,this.size,2);s.uniform2fv(this.addr,t)}function yx(s,e){const t=zs(e,this.size,3);s.uniform3fv(this.addr,t)}function Sx(s,e){const t=zs(e,this.size,4);s.uniform4fv(this.addr,t)}function bx(s,e){const t=zs(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function wx(s,e){const t=zs(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function Ex(s,e){const t=zs(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function Tx(s,e){s.uniform1iv(this.addr,e)}function Ax(s,e){s.uniform2iv(this.addr,e)}function Rx(s,e){s.uniform3iv(this.addr,e)}function Cx(s,e){s.uniform4iv(this.addr,e)}function Px(s,e){s.uniform1uiv(this.addr,e)}function Nx(s,e){s.uniform2uiv(this.addr,e)}function Lx(s,e){s.uniform3uiv(this.addr,e)}function Ix(s,e){s.uniform4uiv(this.addr,e)}function Dx(s,e,t){const n=this.cache,i=e.length,r=qa(t,i);Yt(n,r)||(s.uniform1iv(this.addr,r),$t(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=ja(dd):a=ud;for(let o=0;o!==i;++o)t.setTexture2D(e[o]||a,r[o])}function Ux(s,e,t){const n=this.cache,i=e.length,r=qa(t,i);Yt(n,r)||(s.uniform1iv(this.addr,r),$t(n,r));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||md,r[a])}function zx(s,e,t){const n=this.cache,i=e.length,r=qa(t,i);Yt(n,r)||(s.uniform1iv(this.addr,r),$t(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=ja(fd):a=gd;for(let o=0;o!==i;++o)t.setTextureCube(e[o]||a,r[o])}function Fx(s,e,t){const n=this.cache,i=e.length,r=qa(t,i);Yt(n,r)||(s.uniform1iv(this.addr,r),$t(n,r));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||pd,r[a])}function kx(s){switch(s){case 5126:return _x;case 35664:return Mx;case 35665:return yx;case 35666:return Sx;case 35674:return bx;case 35675:return wx;case 35676:return Ex;case 5124:case 35670:return Tx;case 35667:case 35671:return Ax;case 35668:case 35672:return Rx;case 35669:case 35673:return Cx;case 5125:return Px;case 36294:return Nx;case 36295:return Lx;case 36296:return Ix;case 35678:case 36198:case 36298:case 36306:case 35682:return Dx;case 35679:case 36299:case 36307:return Ux;case 35680:case 36300:case 36308:case 36293:return zx;case 36289:case 36303:case 36311:case 36292:return Fx}}class Ox{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=vx(t.type)}}class Bx{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=kx(t.type)}}class Gx{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(e,t[o.id],n)}}}const Po=/(\w+)(\])?(\[|\.)?/g;function Ch(s,e){s.seq.push(e),s.map[e.id]=e}function Hx(s,e,t){const n=s.name,i=n.length;for(Po.lastIndex=0;;){const r=Po.exec(n),a=Po.lastIndex;let o=r[1];const c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===i){Ch(t,l===void 0?new Ox(o,s,e):new Bx(o,s,e));break}else{let d=t.map[o];d===void 0&&(d=new Gx(o),Ch(t,d)),t=d}}}class xa{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);Hx(o,c,this)}const i=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(e,t,n,i){const r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,a=t.length;r!==a;++r){const o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,r=e.length;i!==r;++i){const a=e[i];a.id in t&&n.push(a)}return n}}function Ph(s,e,t){const n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}const Vx=37297;let Wx=0;function Xx(s,e){const t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const Nh=new Ze;function qx(s){ft._getMatrix(Nh,ft.workingColorSpace,s);const e=`mat3( ${Nh.elements.map(t=>t.toFixed(4))} )`;switch(ft.getTransfer(s)){case Ca:return[e,"LinearTransferOETF"];case wt:return[e,"sRGBTransferOETF"];default:return $e("WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function Lh(s,e,t){const n=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Xx(s.getShaderSource(e),o)}else return r}function jx(s,e){const t=qx(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Yx={[zl]:"Linear",[Fl]:"Reinhard",[kl]:"Cineon",[Is]:"ACESFilmic",[Bl]:"AgX",[Gl]:"Neutral",[Ol]:"Custom"};function $x(s,e){const t=Yx[e];return t===void 0?($e("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const sa=new k;function Kx(){ft.getLuminanceCoefficients(sa);const s=sa.x.toFixed(4),e=sa.y.toFixed(4),t=sa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Zx(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(nr).join(`
`)}function Jx(s){const e=[];for(const t in s){const n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Qx(s,e){const t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(e,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:s.getAttribLocation(e,a),locationSize:o}}return t}function nr(s){return s!==""}function Ih(s,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Dh(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const ev=/^[ \t]*#include +<([\w\d./]+)>/gm;function Cl(s){return s.replace(ev,tv)}function tv(s,e){const t=st[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Cl(t)}const nv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Uh(s){return s.replace(nv,iv)}function iv(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function zh(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const sv={[rr]:"SHADOWMAP_TYPE_PCF",[Qs]:"SHADOWMAP_TYPE_VSM"};function rv(s){return sv[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const av={[Vi]:"ENVMAP_MODE_REFRACTION"};function ov(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":av[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const lv={[Ul]:"ENVMAP_BLENDING_MULTIPLY",[df]:"ENVMAP_BLENDING_MIX",[ff]:"ENVMAP_BLENDING_ADD"};function cv(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":lv[s.combine]||"ENVMAP_BLENDING_NONE"}function hv(s,e,t,n){const i=s.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const c=rv(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=ov(t),d=cv(t),u=Zx(t),f=Jx(r),p=i.createProgram();let x,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(nr).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(nr).join(`
`),m.length>0&&(m+=`
`)):(x=[zh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(nr).join(`
`),m=[zh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==li?"#define TONE_MAPPING":"",t.toneMapping!==li?st.tonemapping_pars_fragment:"",t.toneMapping!==li?$x("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",st.colorspace_pars_fragment,jx("linearToOutputTexel",t.outputColorSpace),Kx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(nr).join(`
`)),a=Cl(a),a=Ih(a,t),a=Dh(a,t),o=Cl(o),o=Ih(o,t),o=Dh(o,t),a=Uh(a),o=Uh(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",t.glslVersion===Lc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Lc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const M=g+x+a,w=g+m+o,_=Ph(i,i.VERTEX_SHADER,M),y=Ph(i,i.FRAGMENT_SHADER,w);i.attachShader(p,_),i.attachShader(p,y),t.index0AttributeName!==void 0?i.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function b(C){if(s.debug.checkShaderErrors){const D=i.getProgramInfoLog(p)||"",U=i.getShaderInfoLog(_)||"",T=i.getShaderInfoLog(y)||"",N=D.trim(),F=U.trim(),H=T.trim();let V=!0,Q=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(V=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,_,y);else{const j=Lh(i,_,"vertex"),J=Lh(i,y,"fragment");vt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+N+`
`+j+`
`+J)}else N!==""?$e("WebGLProgram: Program Info Log:",N):(F===""||H==="")&&(Q=!1);Q&&(C.diagnostics={runnable:V,programLog:N,vertexShader:{log:F,prefix:x},fragmentShader:{log:H,prefix:m}})}i.deleteShader(_),i.deleteShader(y),v=new xa(i,p),S=Qx(i,p)}let v;this.getUniforms=function(){return v===void 0&&b(this),v};let S;this.getAttributes=function(){return S===void 0&&b(this),S};let I=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=i.getProgramParameter(p,Vx)),I},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Wx++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=_,this.fragmentShader=y,this}let uv=0;class dv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const i=this._getShaderCacheForMaterial(e);return i.has(t)===!1&&(i.add(t),t.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new fv(e),t.set(e,n)),n}}class fv{constructor(e){this.id=uv++,this.code=e,this.usedTimes=0}}function pv(s){return s===Wi||s===Ea||s===Ta}function mv(s,e,t,n,i,r){const a=new ku,o=new dv,c=new Set,l=[],h=new Map,d=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(v){return c.add(v),v===0?"uv":`uv${v}`}function p(v,S,I,C,D,U){const T=C.fog,N=D.geometry,F=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?C.environment:null,H=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,V=e.get(v.envMap||F,H),Q=u[v.type];let j=n.precision;v.precision!==null&&(j=n.getMaxPrecision(v.precision),j!==v.precision&&$e("WebGLProgram.getParameters:",v.precision,"not supported, using",j,"instead."));const J=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,ue=J!==void 0?J.length:0;let oe=0;N.morphAttributes.position!==void 0&&(oe=1),N.morphAttributes.normal!==void 0&&(oe=2),N.morphAttributes.color!==void 0&&(oe=3);let K,$,de,Pe;if(Q){const Ae=qn[Q];K=Ae.vertexShader,$=Ae.fragmentShader}else{K=v.vertexShader,$=v.fragmentShader;const Ae=o.getVertexShaderStage(v),it=o.getFragmentShaderStage(v);o.update(v,Ae,it),de=Ae.id,Pe=it.id}const He=s.getRenderTarget(),Ee=s.state.buffers.depth.getReversed(),Ve=D.isInstancedMesh===!0,Nt=D.isBatchedMesh===!0,We=!!v.map,rt=!!v.matcap,pt=!!V,ae=pt&&V.isPMREMTexture===!0,ve=!!v.aoMap,pe=!!v.lightMap,Ne=!!v.bumpMap&&v.wireframe===!1,be=!!v.normalMap,Je=!!v.displacementMap,Oe=!!v.emissiveMap,lt=!!v.metalnessMap,ut=!!v.roughnessMap,_t=v.anisotropy>0,G=v.clearcoat>0,Gt=v.diffuseRoughness>0,ct=v.dispersion>0,Tt=v.retroreflectivity>0,ge=v.iridescence>0,zt=v.sheen>0,Xe=v.transmission>0,Ye=_t&&!!v.anisotropyMap,L=G&&!!v.clearcoatMap,A=G&&!!v.clearcoatNormalMap,X=G&&!!v.clearcoatRoughnessMap,le=Gt&&!!v.diffuseRoughnessMap,se=ge&&!!v.iridescenceMap,xe=ge&&!!v.iridescenceThicknessMap,Me=zt&&!!v.sheenColorMap,te=zt&&!!v.sheenRoughnessMap,ne=!!v.specularMap,_e=!!v.specularColorMap,Ie=!!v.specularIntensityMap,z=Xe&&!!v.transmissionMap,ee=Xe&&!!v.thicknessMap,ce=!!v.gradientMap,fe=!!v.alphaMap,we=v.alphaTest>0,Te=!!v.alphaHash,qe=!!v.extensions;let he=li;v.toneMapped&&(He===null||He.isXRRenderTarget===!0)&&(he=s.toneMapping);const tt=ae?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Fe={shaderID:Q,shaderType:v.type,shaderName:v.name,vertexShader:K,fragmentShader:$,defines:v.defines,customVertexShaderID:de,customFragmentShaderID:Pe,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:j,batching:Nt,batchingColor:Nt&&D._colorsTexture!==null,instancing:Ve,instancingColor:Ve&&D.instanceColor!==null,instancingMorph:Ve&&D.morphTexture!==null,outputColorSpace:He===null?s.outputColorSpace:He.isXRRenderTarget===!0?He.texture.colorSpace:ft.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:We,matcap:rt,envMap:pt,envMapMode:pt&&V.mapping,envMapPMREM:ae,envMapMaxLod:ae?tt.length-1:null,envMapSize:ae?tt[0].width:null,aoMap:ve,lightMap:pe,bumpMap:Ne,normalMap:be,displacementMap:Je,emissiveMap:Oe,normalMapObjectSpace:be&&v.normalMapType===gf,normalMapTangentSpace:be&&v.normalMapType===Aa,packedNormalMap:be&&v.normalMapType===Aa&&pv(v.normalMap.format),metalnessMap:lt,roughnessMap:ut,anisotropy:_t,anisotropyMap:Ye,clearcoat:G,clearcoatMap:L,clearcoatNormalMap:A,clearcoatRoughnessMap:X,diffuseRoughness:Gt,diffuseRoughnessMap:le,dispersion:ct,retroreflection:Tt,iridescence:ge,iridescenceMap:se,iridescenceThicknessMap:xe,sheen:zt,sheenColorMap:Me,sheenRoughnessMap:te,specularMap:ne,specularColorMap:_e,specularIntensityMap:Ie,transmission:Xe,transmissionMap:z,thicknessMap:ee,gradientMap:ce,opaque:v.transparent===!1&&v.blending===Oi&&v.alphaToCoverage===!1,alphaMap:fe,alphaTest:we,alphaHash:Te,combine:v.combine,mapUv:We&&f(v.map.channel),aoMapUv:ve&&f(v.aoMap.channel),lightMapUv:pe&&f(v.lightMap.channel),bumpMapUv:Ne&&f(v.bumpMap.channel),normalMapUv:be&&f(v.normalMap.channel),displacementMapUv:Je&&f(v.displacementMap.channel),emissiveMapUv:Oe&&f(v.emissiveMap.channel),metalnessMapUv:lt&&f(v.metalnessMap.channel),roughnessMapUv:ut&&f(v.roughnessMap.channel),anisotropyMapUv:Ye&&f(v.anisotropyMap.channel),clearcoatMapUv:L&&f(v.clearcoatMap.channel),clearcoatNormalMapUv:A&&f(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:X&&f(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:le&&f(v.diffuseRoughnessMap.channel),iridescenceMapUv:se&&f(v.iridescenceMap.channel),iridescenceThicknessMapUv:xe&&f(v.iridescenceThicknessMap.channel),sheenColorMapUv:Me&&f(v.sheenColorMap.channel),sheenRoughnessMapUv:te&&f(v.sheenRoughnessMap.channel),specularMapUv:ne&&f(v.specularMap.channel),specularColorMapUv:_e&&f(v.specularColorMap.channel),specularIntensityMapUv:Ie&&f(v.specularIntensityMap.channel),transmissionMapUv:z&&f(v.transmissionMap.channel),thicknessMapUv:ee&&f(v.thicknessMap.channel),alphaMapUv:fe&&f(v.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(be||_t),vertexNormals:!!N.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!N.attributes.uv&&(We||fe),fog:!!T,useFog:v.fog===!0,fogExp2:!!T&&T.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||N.attributes.normal===void 0&&be===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:Ee,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:ue,morphTextureStride:oe,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:U.filter(Ae=>Ae.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:s.shadowMap.enabled&&I.length>0,shadowMapType:s.shadowMap.type,toneMapping:he,decodeVideoTexture:We&&v.map.isVideoTexture===!0&&ft.getTransfer(v.map.colorSpace)===wt,decodeVideoTextureEmissive:Oe&&v.emissiveMap.isVideoTexture===!0&&ft.getTransfer(v.emissiveMap.colorSpace)===wt,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===rn,flipSided:v.side===Jt,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:qe&&v.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(qe&&v.extensions.multiDraw===!0||Nt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Fe.vertexUv1s=c.has(1),Fe.vertexUv2s=c.has(2),Fe.vertexUv3s=c.has(3),c.clear(),Fe}function x(v){const S=[];if(v.shaderID?S.push(v.shaderID):(S.push(v.customVertexShaderID),S.push(v.customFragmentShaderID)),v.defines!==void 0)for(const I in v.defines)S.push(I),S.push(v.defines[I]);return v.isRawShaderMaterial===!1&&(m(S,v),g(S,v)),S.push(v.customProgramCacheKey),S.join()}function m(v,S){v.push(S.precision),v.push(S.outputColorSpace),v.push(S.envMapMode),v.push(S.envMapPMREM),v.push(S.envMapMaxLod),v.push(S.envMapSize),v.push(S.mapUv),v.push(S.alphaMapUv),v.push(S.lightMapUv),v.push(S.aoMapUv),v.push(S.bumpMapUv),v.push(S.normalMapUv),v.push(S.displacementMapUv),v.push(S.emissiveMapUv),v.push(S.metalnessMapUv),v.push(S.roughnessMapUv),v.push(S.anisotropyMapUv),v.push(S.clearcoatMapUv),v.push(S.clearcoatNormalMapUv),v.push(S.clearcoatRoughnessMapUv),v.push(S.diffuseRoughnessMapUv),v.push(S.iridescenceMapUv),v.push(S.iridescenceThicknessMapUv),v.push(S.sheenColorMapUv),v.push(S.sheenRoughnessMapUv),v.push(S.specularMapUv),v.push(S.specularColorMapUv),v.push(S.specularIntensityMapUv),v.push(S.transmissionMapUv),v.push(S.thicknessMapUv),v.push(S.combine),v.push(S.fogExp2),v.push(S.sizeAttenuation),v.push(S.morphTargetsCount),v.push(S.numSunLights),v.push(S.numDirLights),v.push(S.numPointLights),v.push(S.numSpotLights),v.push(S.numSpotLightMaps),v.push(S.numHemiLights),v.push(S.numRectAreaLights),v.push(S.numSunLightShadows),v.push(S.numDirLightShadows),v.push(S.numPointLightShadows),v.push(S.numSpotLightShadows),v.push(S.numSpotLightShadowsWithMaps),v.push(S.numLightProbeGrids),v.push(S.shadowMapType),v.push(S.toneMapping),v.push(S.numClippingPlanes),v.push(S.numClipIntersection),v.push(S.depthPacking)}function g(v,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function M(v){const S=u[v.type];let I;if(S){const C=qn[S];I=vr.clone(C.uniforms)}else I=v.uniforms;return I}function w(v,S){let I=h.get(S);return I!==void 0?++I.usedTimes:(I=new hv(s,S,v,i),l.push(I),h.set(S,I)),I}function _(v){if(--v.usedTimes===0){const S=l.indexOf(v);l[S]=l[l.length-1],l.pop(),h.delete(v.cacheKey),v.destroy()}}function y(v){o.remove(v)}function b(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:M,acquireProgram:w,releaseProgram:_,releaseShaderCache:y,programs:l,dispose:b}}function gv(){let s=new WeakMap;function e(a){return s.has(a)}function t(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,c){s.get(a)[o]=c}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function xv(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.materialVariant!==e.materialVariant?s.materialVariant-e.materialVariant:s.z!==e.z?s.z-e.z:s.id-e.id}function Fh(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function kh(){const s=[];let e=0;const t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function a(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function o(u,f,p,x,m,g){let M=s[e];return M===void 0?(M={id:u.id,object:u,geometry:f,material:p,materialVariant:a(u),groupOrder:x,renderOrder:u.renderOrder,z:m,group:g},s[e]=M):(M.id=u.id,M.object=u,M.geometry=f,M.material=p,M.materialVariant=a(u),M.groupOrder=x,M.renderOrder=u.renderOrder,M.z=m,M.group=g),e++,M}function c(u,f,p,x,m,g,M){M.reversedDepth===!0&&(m=-m);const w=o(u,f,p,x,m,g);p.transmission>0?n.push(w):p.transparent===!0?i.push(w):t.push(w)}function l(u,f,p,x,m,g){const M=o(u,f,p,x,m,g);p.transmission>0?n.unshift(M):p.transparent===!0?i.unshift(M):t.unshift(M)}function h(u,f){t.length>1&&t.sort(u||xv),n.length>1&&n.sort(f||Fh),i.length>1&&i.sort(f||Fh)}function d(){for(let u=e,f=s.length;u<f;u++){const p=s[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:c,unshift:l,finish:d,sort:h}}function vv(){let s=new WeakMap;function e(n,i){const r=s.get(n);let a;return r===void 0?(a=new kh,s.set(n,[a])):i>=r.length?(a=new kh,r.push(a)):a=r[i],a}function t(){s=new WeakMap}return{get:e,dispose:t}}function _v(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new k,color:new Ke};break;case"SpotLight":t={position:new k,direction:new k,color:new Ke,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new k,color:new Ke,distance:0,decay:0};break;case"HemisphereLight":t={direction:new k,skyColor:new Ke,groundColor:new Ke};break;case"RectAreaLight":t={color:new Ke,position:new k,halfWidth:new k,halfHeight:new k};break}return s[e.id]=t,t}}}function Mv(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ie,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}let yv=0;function Sv(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function bv(s){const e=new _v,t=Mv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new k,r=new bt,a=new bt;function o(l){let h=0,d=0,u=0,f=0,p=0,x=0,m=0,g=0,M=0,w=0,_=0,y=0,b=0,v=0,S=0,I=0;l.sort(Sv);for(let D=0,U=l.length;D<U;D++){const T=l[D],N=T.color,F=T.intensity,H=T.distance;let V=null;if(T.shadow&&T.shadow.map&&(T.shadow.map.texture.format===Wi?V=T.shadow.map.texture:V=T.shadow.map.depthTexture||T.shadow.map.texture),T.isAmbientLight)h+=N.r*F,d+=N.g*F,u+=N.b*F;else if(T.isSunLight){const Q=e.get(T);if(Q.color.copy(T.color).multiplyScalar(T.intensity),T.castShadow){const j=T.shadow,J=t.get(T);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize.copy(j.mapSize).multiply(j.getFrameExtents()),n.sunShadow[p]=J,n.sunShadowMap[p]=V;const ue=j.getViewportCount();for(let oe=0;oe<ue;oe++)n.sunShadowMatrix[x+oe]=j.getMatrix(oe),n.sunShadowCascade[x+oe]=j._cascadeData[oe];x+=ue,p++}n.sun[f]=Q,f++}else if(T.isDirectionalLight){const Q=e.get(T);if(Q.color.copy(T.color).multiplyScalar(T.intensity),T.castShadow){const j=T.shadow,J=t.get(T);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,n.directionalShadow[m]=J,n.directionalShadowMap[m]=V,n.directionalShadowMatrix[m]=T.shadow.matrix,y++}n.directional[m]=Q,m++}else if(T.isSpotLight){const Q=e.get(T);Q.position.setFromMatrixPosition(T.matrixWorld),Q.color.copy(N).multiplyScalar(F),Q.distance=H,Q.coneCos=Math.cos(T.angle),Q.penumbraCos=Math.cos(T.angle*(1-T.penumbra)),Q.decay=T.decay,n.spot[M]=Q;const j=T.shadow;if(T.map&&(n.spotLightMap[S]=T.map,S++,j.updateMatrices(T),T.castShadow&&I++),n.spotLightMatrix[M]=j.matrix,T.castShadow){const J=t.get(T);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,n.spotShadow[M]=J,n.spotShadowMap[M]=V,v++}M++}else if(T.isRectAreaLight){const Q=e.get(T);Q.color.copy(N).multiplyScalar(F),Q.halfWidth.set(T.width*.5,0,0),Q.halfHeight.set(0,T.height*.5,0),n.rectArea[w]=Q,w++}else if(T.isPointLight){const Q=e.get(T);if(Q.color.copy(T.color).multiplyScalar(T.intensity),Q.distance=T.distance,Q.decay=T.decay,T.castShadow){const j=T.shadow,J=t.get(T);J.shadowIntensity=j.intensity,J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,J.shadowCameraNear=j.camera.near,J.shadowCameraFar=j.camera.far,n.pointShadow[g]=J,n.pointShadowMap[g]=V,n.pointShadowMatrix[g]=T.shadow.matrix,b++}n.point[g]=Q,g++}else if(T.isHemisphereLight){const Q=e.get(T);Q.skyColor.copy(T.color).multiplyScalar(F),Q.groundColor.copy(T.groundColor).multiplyScalar(F),n.hemi[_]=Q,_++}}w>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Re.LTC_FLOAT_1,n.rectAreaLTC2=Re.LTC_FLOAT_2):(n.rectAreaLTC1=Re.LTC_HALF_1,n.rectAreaLTC2=Re.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;const C=n.hash;(C.sunLength!==f||C.directionalLength!==m||C.pointLength!==g||C.spotLength!==M||C.rectAreaLength!==w||C.hemiLength!==_||C.numSunShadows!==p||C.numDirectionalShadows!==y||C.numPointShadows!==b||C.numSpotShadows!==v||C.numSpotMaps!==S)&&(n.sun.length=f,n.directional.length=m,n.spot.length=M,n.rectArea.length=w,n.point.length=g,n.hemi.length=_,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.directionalShadowMatrix.length=y,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=v,n.spotShadowMap.length=v,n.spotLightMatrix.length=v+S-I,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=I,C.sunLength=f,C.directionalLength=m,C.pointLength=g,C.spotLength=M,C.rectAreaLength=w,C.hemiLength=_,C.numSunShadows=p,C.numDirectionalShadows=y,C.numPointShadows=b,C.numSpotShadows=v,C.numSpotMaps=S,n.version=yv++)}function c(l,h){let d=0,u=0,f=0,p=0,x=0,m=0;const g=h.matrixWorldInverse;for(let M=0,w=l.length;M<w;M++){const _=l[M];if(_.isSunLight){const y=n.sun[d];y.direction.setFromMatrixPosition(_.matrixWorld),y.direction.transformDirection(g),d++}else if(_.isDirectionalLight){const y=n.directional[u];y.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(g),u++}else if(_.isSpotLight){const y=n.spot[p];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(g),y.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(g),p++}else if(_.isRectAreaLight){const y=n.rectArea[x];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(g),a.identity(),r.copy(_.matrixWorld),r.premultiply(g),a.extractRotation(r),y.halfWidth.set(_.width*.5,0,0),y.halfHeight.set(0,_.height*.5,0),y.halfWidth.applyMatrix4(a),y.halfHeight.applyMatrix4(a),x++}else if(_.isPointLight){const y=n.point[f];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(g),f++}else if(_.isHemisphereLight){const y=n.hemi[m];y.direction.setFromMatrixPosition(_.matrixWorld),y.direction.transformDirection(g),m++}}}return{setup:o,setupView:c,state:n}}function Oh(s){const e=new bv(s),t=[],n=[],i=[];function r(d){h.camera=d,t.length=0,n.length=0,i.length=0}function a(d){d.isLightProbeGrid?i.push(d):t.push(d)}function o(d){n.push(d)}function c(){e.setup(t),i.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function l(d){e.setupView(t,d)}const h={lightsArray:t,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function wv(s){let e=new WeakMap;function t(i,r=0){const a=e.get(i);let o;return a===void 0?(o=new Oh(s),e.set(i,[o])):r>=a.length?(o=new Oh(s),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const Ev=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Tv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Av=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],Rv=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],Bh=new bt,Zs=new k,No=new k;function Cv(s,e,t){let n=new fr;const i=new ie,r=new ie,a=new Dt,o=new k0,c=new O0,l={},h=t.maxTextureSize,d={[Hi]:Jt,[Jt]:Hi,[rn]:rn},u=new dn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ie},radius:{value:4}},vertexShader:Ev,fragmentShader:Tv}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const p=new Et;p.setAttribute("position",new gn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new me(p,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=rr;let g=this.type;this.render=function(b,v,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;this.type===qd&&($e("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=rr);const I=s.getRenderTarget(),C=s.getActiveCubeFace(),D=s.getActiveMipmapLevel(),U=s.state;U.setBlending(ki),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);const T=g!==this.type;T&&v.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(F=>F.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,F=b.length;N<F;N++){const H=b[N],V=H.shadow;if(V===void 0){$e("WebGLShadowMap:",H,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;i.copy(V.mapSize);const Q=V.getFrameExtents();i.multiply(Q),r.copy(V.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/Q.x),i.x=r.x*Q.x,V.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/Q.y),i.y=r.y*Q.y,V.mapSize.y=r.y));const j=s.state.buffers.depth.getReversed();if(V.camera._reversedDepth=j,V.map===null||T===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Qs){if(H.isPointLight){$e("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new pn(i.x,i.y,{format:Wi,type:fn,minFilter:un,magFilter:un,generateMipmaps:!1}),V.map.texture.name=H.name+".shadowMap",V.map.depthTexture=new As(i.x,i.y,wn),V.map.depthTexture.name=H.name+".shadowMapDepth",V.map.depthTexture.format=hi,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Ot,V.map.depthTexture.magFilter=Ot}else H.isPointLight?(V.map=new oc(i.x),V.map.depthTexture=new qu(i.x,Yn)):(V.map=new pn(i.x,i.y),V.map.depthTexture=new As(i.x,i.y,Yn)),V.map.depthTexture.name=H.name+".shadowMap",V.map.depthTexture.format=hi,this.type===rr?(V.map.depthTexture.compareFunction=j?Nu:Pu,V.map.depthTexture.minFilter=un,V.map.depthTexture.magFilter=un):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Ot,V.map.depthTexture.magFilter=Ot);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==i.x||V.map.height!==i.y)&&V.map.setSize(i.x,i.y);const J=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();H.isPointLight!==!0&&V.updateMatrices(H,S);const ue=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:S.layers;for(let oe=0;oe<J;oe++){const K=V.getCamera(oe);if(H.isPointLight){const $=V.camera,de=V.matrix,Pe=H.distance||$.far;Pe!==$.far&&($.far=Pe,$.updateProjectionMatrix()),Zs.setFromMatrixPosition(H.matrixWorld),$.position.copy(Zs),No.copy($.position),No.add(Av[oe]),$.up.copy(Rv[oe]),$.lookAt(No),$.updateMatrixWorld(),de.makeTranslation(-Zs.x,-Zs.y,-Zs.z),Bh.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),V._frustum.setFromProjectionMatrix(Bh,$.coordinateSystem,$.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)s.setRenderTarget(V.map,oe),s.clear();else{oe===0&&(s.setRenderTarget(V.map),s.clear());const $=V.getViewport(oe);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),U.viewport(a)}n=V.getFrustum(oe),_(v,S,K,H,ue,this.type)}V.isPointLightShadow!==!0&&this.type===Qs&&M(V,S),V.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(I,C,D)};function M(b,v){const S=e.update(x);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null?b.mapPass=new pn(i.x,i.y,{format:Wi,type:fn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),u.uniforms.shadow_pass.value=b.map.depthTexture,u.uniforms.resolution.value.set(b.map.width,b.map.height),u.uniforms.radius.value=b.radius,s.setRenderTarget(b.mapPass),s.clear(),s.renderBufferDirect(v,null,S,u,x,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,s.setRenderTarget(b.map),s.clear(),s.renderBufferDirect(v,null,S,f,x,null)}function w(b,v,S,I){let C=null;const D=S.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(D!==void 0)C=D;else if(C=S.isPointLight===!0?c:o,s.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){const U=C.uuid,T=v.uuid;let N=l[U];N===void 0&&(N={},l[U]=N);let F=N[T];F===void 0&&(F=C.clone(),N[T]=F,v.addEventListener("dispose",y)),C=F}if(C.visible=v.visible,C.wireframe=v.wireframe,I===Qs?C.side=v.shadowSide!==null?v.shadowSide:v.side:C.side=v.shadowSide!==null?v.shadowSide:d[v.side],C.alphaMap=v.alphaMap,C.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,C.map=v.map,C.clipShadows=v.clipShadows,C.clippingPlanes=v.clippingPlanes,C.clipIntersection=v.clipIntersection,C.displacementMap=v.displacementMap,C.displacementScale=v.displacementScale,C.displacementBias=v.displacementBias,C.wireframeLinewidth=v.wireframeLinewidth,C.linewidth=v.linewidth,S.isPointLight===!0&&C.isMeshDistanceMaterial===!0){const U=s.properties.get(C);U.light=S}return C}function _(b,v,S,I,C,D){if(b.visible===!1)return;if(b.layers.test(C)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&D===Qs)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,b.matrixWorld);const N=e.update(b),F=b.material;if(Array.isArray(F)){const H=N.groups;for(let V=0,Q=H.length;V<Q;V++){const j=H[V],J=F[j.materialIndex];if(J&&J.visible){const ue=w(b,J,I,D);b.onBeforeShadow(s,b,v,S,N,ue,j),s.renderBufferDirect(S,null,N,ue,b,j),b.onAfterShadow(s,b,v,S,N,ue,j)}}}else if(F.visible){const H=w(b,F,I,D);b.onBeforeShadow(s,b,v,S,N,H,null),s.renderBufferDirect(S,null,N,H,b,null),b.onAfterShadow(s,b,v,S,N,H,null)}}const T=b.children;for(let N=0,F=T.length;N<F;N++)_(T[N],v,S,I,C,D)}function y(b){b.target.removeEventListener("dispose",y);for(const S in l){const I=l[S],C=b.target.uuid;C in I&&(I[C].dispose(),delete I[C])}}}function Pv(s,e){function t(){let z=!1;const ee=new Dt;let ce=null;const fe=new Dt(0,0,0,0);return{setMask:function(we){ce!==we&&!z&&(s.colorMask(we,we,we,we),ce=we)},setLocked:function(we){z=we},setClear:function(we,Te,qe,he,tt){tt===!0&&(we*=he,Te*=he,qe*=he),ee.set(we,Te,qe,he),fe.equals(ee)===!1&&(s.clearColor(we,Te,qe,he),fe.copy(ee))},reset:function(){z=!1,ce=null,fe.set(-1,0,0,0)}}}function n(){let z=!1,ee=!1,ce=null,fe=null,we=null;return{setReversed:function(Te){if(ee!==Te){const qe=e.get("EXT_clip_control");Te?qe.clipControlEXT(qe.LOWER_LEFT_EXT,qe.ZERO_TO_ONE_EXT):qe.clipControlEXT(qe.LOWER_LEFT_EXT,qe.NEGATIVE_ONE_TO_ONE_EXT),ee=Te;const he=we;we=null,this.setClear(he)}},getReversed:function(){return ee},setTest:function(Te){Te?Ee(s.DEPTH_TEST):Ve(s.DEPTH_TEST)},setMask:function(Te){ce!==Te&&!z&&(s.depthMask(Te),ce=Te)},setFunc:function(Te){if(ee&&(Te=Tf[Te]),fe!==Te){switch(Te){case ko:s.depthFunc(s.NEVER);break;case Oo:s.depthFunc(s.ALWAYS);break;case Bo:s.depthFunc(s.LESS);break;case cr:s.depthFunc(s.LEQUAL);break;case Go:s.depthFunc(s.EQUAL);break;case Ho:s.depthFunc(s.GEQUAL);break;case Vo:s.depthFunc(s.GREATER);break;case Wo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}fe=Te}},setLocked:function(Te){z=Te},setClear:function(Te){we!==Te&&(we=Te,ee&&(Te=1-Te),s.clearDepth(Te))},reset:function(){z=!1,ce=null,fe=null,we=null,ee=!1}}}function i(){let z=!1,ee=null,ce=null,fe=null,we=null,Te=null,qe=null,he=null,tt=null;return{setTest:function(Fe){z||(Fe?Ee(s.STENCIL_TEST):Ve(s.STENCIL_TEST))},setMask:function(Fe){ee!==Fe&&!z&&(s.stencilMask(Fe),ee=Fe)},setFunc:function(Fe,Ae,it){(ce!==Fe||fe!==Ae||we!==it)&&(s.stencilFunc(Fe,Ae,it),ce=Fe,fe=Ae,we=it)},setOp:function(Fe,Ae,it){(Te!==Fe||qe!==Ae||he!==it)&&(s.stencilOp(Fe,Ae,it),Te=Fe,qe=Ae,he=it)},setLocked:function(Fe){z=Fe},setClear:function(Fe){tt!==Fe&&(s.clearStencil(Fe),tt=Fe)},reset:function(){z=!1,ee=null,ce=null,fe=null,we=null,Te=null,qe=null,he=null,tt=null}}}const r=new t,a=new n,o=new i;let c={};const l=new WeakMap;let h={},d={},u={},f=new WeakMap,p=[],x=null,m=!1,g=null,M=null,w=null,_=null,y=null,b=null,v=null,S=new Ke(0,0,0),I=0,C=!1,D=null,U=null,T=null,N=null,F=null;const H=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let V=!1,Q=0;const j=s.getParameter(s.VERSION);j.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(j)[1]),V=Q>=1):j.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),V=Q>=2);let J=null,ue={};const oe=s.getParameter(s.SCISSOR_BOX),K=s.getParameter(s.VIEWPORT),$=new Dt().fromArray(oe),de=new Dt().fromArray(K);function Pe(z,ee,ce,fe){const we=new Uint8Array(4),Te=s.createTexture();s.bindTexture(z,Te),s.texParameteri(z,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(z,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let qe=0;qe<ce;qe++)z===s.TEXTURE_3D||z===s.TEXTURE_2D_ARRAY?s.texImage3D(ee,0,s.RGBA,1,1,fe,0,s.RGBA,s.UNSIGNED_BYTE,we):s.texImage2D(ee+qe,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,we);return Te}const He={};He[s.TEXTURE_2D]=Pe(s.TEXTURE_2D,s.TEXTURE_2D,1),He[s.TEXTURE_CUBE_MAP]=Pe(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),He[s.TEXTURE_2D_ARRAY]=Pe(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),He[s.TEXTURE_3D]=Pe(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Ee(s.DEPTH_TEST),a.setFunc(cr),be(!1),Je(Rc),Ee(s.CULL_FACE),pe(ki);function Ee(z){h[z]!==!0&&(s.enable(z),h[z]=!0)}function Ve(z){h[z]!==!1&&(s.disable(z),h[z]=!1)}function Nt(z,ee){return z===s.FRAMEBUFFER?u[s.DRAW_FRAMEBUFFER]===ee&&u[s.READ_FRAMEBUFFER]===ee?!1:(s.bindFramebuffer(s.FRAMEBUFFER,ee),u[s.DRAW_FRAMEBUFFER]=ee,u[s.READ_FRAMEBUFFER]=ee,!0):u[z]===ee?!1:(s.bindFramebuffer(z,ee),u[z]=ee,!0)}function We(z){return z===s.FRAMEBUFFER&&(z=s.DRAW_FRAMEBUFFER),u[z]||null}function rt(z,ee){let ce=p,fe=!1;if(z){ce=f.get(ee),ce===void 0&&(ce=[],f.set(ee,ce));const we=z.textures;if(ce.length!==we.length||ce[0]!==s.COLOR_ATTACHMENT0){for(let Te=0,qe=we.length;Te<qe;Te++)ce[Te]=s.COLOR_ATTACHMENT0+Te;ce.length=we.length,fe=!0}}else ce[0]!==s.BACK&&(ce[0]=s.BACK,fe=!0);fe&&s.drawBuffers(ce)}function pt(z){return x!==z?(s.useProgram(z),x=z,!0):!1}const ae={[Ms]:s.FUNC_ADD,[Yd]:s.FUNC_SUBTRACT,[$d]:s.FUNC_REVERSE_SUBTRACT};ae[Kd]=s.MIN,ae[Zd]=s.MAX;const ve={[Jd]:s.ZERO,[Qd]:s.ONE,[ef]:s.SRC_COLOR,[yu]:s.SRC_ALPHA,[of]:s.SRC_ALPHA_SATURATE,[rf]:s.DST_COLOR,[nf]:s.DST_ALPHA,[tf]:s.ONE_MINUS_SRC_COLOR,[Su]:s.ONE_MINUS_SRC_ALPHA,[af]:s.ONE_MINUS_DST_COLOR,[sf]:s.ONE_MINUS_DST_ALPHA,[lf]:s.CONSTANT_COLOR,[cf]:s.ONE_MINUS_CONSTANT_COLOR,[hf]:s.CONSTANT_ALPHA,[uf]:s.ONE_MINUS_CONSTANT_ALPHA};function pe(z,ee,ce,fe,we,Te,qe,he,tt,Fe){if(z===ki){m===!0&&(Ve(s.BLEND),m=!1);return}if(m===!1&&(Ee(s.BLEND),m=!0),z!==jd){if(z!==g||Fe!==C){if((M!==Ms||y!==Ms)&&(s.blendEquation(s.FUNC_ADD),M=Ms,y=Ms),Fe)switch(z){case Oi:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ei:s.blendFunc(s.ONE,s.ONE);break;case Cc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Pc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:vt("WebGLState: Invalid blending: ",z);break}else switch(z){case Oi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ei:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Cc:vt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Pc:vt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:vt("WebGLState: Invalid blending: ",z);break}w=null,_=null,b=null,v=null,S.set(0,0,0),I=0,g=z,C=Fe}return}we=we||ee,Te=Te||ce,qe=qe||fe,(ee!==M||we!==y)&&(s.blendEquationSeparate(ae[ee],ae[we]),M=ee,y=we),(ce!==w||fe!==_||Te!==b||qe!==v)&&(s.blendFuncSeparate(ve[ce],ve[fe],ve[Te],ve[qe]),w=ce,_=fe,b=Te,v=qe),(he.equals(S)===!1||tt!==I)&&(s.blendColor(he.r,he.g,he.b,tt),S.copy(he),I=tt),g=z,C=!1}function Ne(z,ee){z.side===rn?Ve(s.CULL_FACE):Ee(s.CULL_FACE);let ce=z.side===Jt;ee&&(ce=!ce),be(ce),z.blending===Oi&&z.transparent===!1?pe(ki):pe(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),a.setFunc(z.depthFunc),a.setTest(z.depthTest),a.setMask(z.depthWrite),r.setMask(z.colorWrite);const fe=z.stencilWrite;o.setTest(fe),fe&&(o.setMask(z.stencilWriteMask),o.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),o.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),lt(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?Ee(s.SAMPLE_ALPHA_TO_COVERAGE):Ve(s.SAMPLE_ALPHA_TO_COVERAGE)}function be(z){D!==z&&(z?s.frontFace(s.CW):s.frontFace(s.CCW),D=z)}function Je(z){z!==Wd?(Ee(s.CULL_FACE),z!==U&&(z===Rc?s.cullFace(s.BACK):z===Xd?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Ve(s.CULL_FACE),U=z}function Oe(z){z!==T&&(V&&s.lineWidth(z),T=z)}function lt(z,ee,ce){z?(Ee(s.POLYGON_OFFSET_FILL),(N!==ee||F!==ce)&&(N=ee,F=ce,a.getReversed()&&(ee=-ee,ce=-ce),s.polygonOffset(ee,ce))):Ve(s.POLYGON_OFFSET_FILL)}function ut(z){z?Ee(s.SCISSOR_TEST):Ve(s.SCISSOR_TEST)}function _t(z){z===void 0&&(z=s.TEXTURE0+H-1),J!==z&&(s.activeTexture(z),J=z)}function G(z,ee,ce){ce===void 0&&(J===null?ce=s.TEXTURE0+H-1:ce=J);let fe=ue[ce];fe===void 0&&(fe={type:void 0,texture:void 0},ue[ce]=fe),(fe.type!==z||fe.texture!==ee)&&(J!==ce&&(s.activeTexture(ce),J=ce),s.bindTexture(z,ee||He[z]),fe.type=z,fe.texture=ee)}function Gt(){const z=ue[J];z!==void 0&&z.type!==void 0&&(s.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function ct(){try{s.compressedTexImage2D(...arguments)}catch(z){vt("WebGLState:",z)}}function Tt(){try{s.compressedTexImage3D(...arguments)}catch(z){vt("WebGLState:",z)}}function ge(){try{s.texSubImage2D(...arguments)}catch(z){vt("WebGLState:",z)}}function zt(){try{s.texSubImage3D(...arguments)}catch(z){vt("WebGLState:",z)}}function Xe(){try{s.compressedTexSubImage2D(...arguments)}catch(z){vt("WebGLState:",z)}}function Ye(){try{s.compressedTexSubImage3D(...arguments)}catch(z){vt("WebGLState:",z)}}function L(){try{s.texStorage2D(...arguments)}catch(z){vt("WebGLState:",z)}}function A(){try{s.texStorage3D(...arguments)}catch(z){vt("WebGLState:",z)}}function X(){try{s.texImage2D(...arguments)}catch(z){vt("WebGLState:",z)}}function le(){try{s.texImage3D(...arguments)}catch(z){vt("WebGLState:",z)}}function se(z){return d[z]!==void 0?d[z]:s.getParameter(z)}function xe(z,ee){d[z]!==ee&&(s.pixelStorei(z,ee),d[z]=ee)}function Me(z){$.equals(z)===!1&&(s.scissor(z.x,z.y,z.z,z.w),$.copy(z))}function te(z){de.equals(z)===!1&&(s.viewport(z.x,z.y,z.z,z.w),de.copy(z))}function ne(z,ee){let ce=l.get(ee);ce===void 0&&(ce=new WeakMap,l.set(ee,ce));let fe=ce.get(z);fe===void 0&&(fe=s.getUniformBlockIndex(ee,z.name),s.uniformBlockBinding(ee,fe,fe),ce.set(z,fe))}function _e(z,ee,ce){const we=l.get(ee).get(z);c[we]!==ce&&(s.bindBufferBase(s.UNIFORM_BUFFER,we,ce),c[we]=ce)}function Ie(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},d={},J=null,ue={},u={},c={},f=new WeakMap,p=[],x=null,m=!1,g=null,M=null,w=null,_=null,y=null,b=null,v=null,S=new Ke(0,0,0),I=0,C=!1,D=null,U=null,T=null,N=null,F=null,$.set(0,0,s.canvas.width,s.canvas.height),de.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Ee,disable:Ve,bindFramebuffer:Nt,getBoundFramebuffer:We,drawBuffers:rt,useProgram:pt,setBlending:pe,setMaterial:Ne,setFlipSided:be,setCullFace:Je,setLineWidth:Oe,setPolygonOffset:lt,setScissorTest:ut,activeTexture:_t,bindTexture:G,unbindTexture:Gt,compressedTexImage2D:ct,compressedTexImage3D:Tt,texImage2D:X,texImage3D:le,pixelStorei:xe,getParameter:se,updateUBOMapping:ne,uniformBlockBinding:_e,texStorage2D:L,texStorage3D:A,texSubImage2D:ge,texSubImage3D:zt,compressedTexSubImage2D:Xe,compressedTexSubImage3D:Ye,scissor:Me,viewport:te,reset:Ie}}function Nv(s,e,t,n,i,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new ie,h=new WeakMap,d=new Set;let u;const f=new WeakMap,p=new Set,x=new FinalizationRegistry(L=>p.delete(L));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(L,A){return m?new OffscreenCanvas(L,A):Pa("canvas")}function M(L,A,X){let le=1;const se=Ye(L);if((se.width>X||se.height>X)&&(le=X/Math.max(se.width,se.height)),le<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){const xe=Math.floor(le*se.width),Me=Math.floor(le*se.height);u===void 0&&(u=g(xe,Me));const te=A?g(xe,Me):u;return te.width=xe,te.height=Me,te.getContext("2d").drawImage(L,0,0,xe,Me),$e("WebGLRenderer: Texture has been resized from ("+se.width+"x"+se.height+") to ("+xe+"x"+Me+")."),te}else return"data"in L&&$e("WebGLRenderer: Image in DataTexture is too big ("+se.width+"x"+se.height+")."),L;return L}function w(L){return L.type===wn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:L.generateMipmaps}function _(L){s.generateMipmap(L)}function y(L){return L.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?s.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function b(L,A,X,le,se,xe=!1){if(L!==null){if(s[L]!==void 0)return s[L];$e("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let Me;le&&(Me=e.get("EXT_texture_norm16"),Me||$e("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let te=A;if(A===s.RED&&(X===s.FLOAT&&(te=s.R32F),X===s.HALF_FLOAT&&(te=s.R16F),X===s.UNSIGNED_BYTE&&(te=s.R8),X===s.UNSIGNED_SHORT&&Me&&(te=Me.R16_EXT),X===s.SHORT&&Me&&(te=Me.R16_SNORM_EXT)),A===s.RED_INTEGER&&(X===s.UNSIGNED_BYTE&&(te=s.R8UI),X===s.UNSIGNED_SHORT&&(te=s.R16UI),X===s.UNSIGNED_INT&&(te=s.R32UI),X===s.BYTE&&(te=s.R8I),X===s.SHORT&&(te=s.R16I),X===s.INT&&(te=s.R32I)),A===s.RG&&(X===s.FLOAT&&(te=s.RG32F),X===s.HALF_FLOAT&&(te=s.RG16F),X===s.UNSIGNED_BYTE&&(te=s.RG8),X===s.UNSIGNED_SHORT&&Me&&(te=Me.RG16_EXT),X===s.SHORT&&Me&&(te=Me.RG16_SNORM_EXT)),A===s.RG_INTEGER&&(X===s.UNSIGNED_BYTE&&(te=s.RG8UI),X===s.UNSIGNED_SHORT&&(te=s.RG16UI),X===s.UNSIGNED_INT&&(te=s.RG32UI),X===s.BYTE&&(te=s.RG8I),X===s.SHORT&&(te=s.RG16I),X===s.INT&&(te=s.RG32I)),A===s.RGB_INTEGER&&(X===s.UNSIGNED_BYTE&&(te=s.RGB8UI),X===s.UNSIGNED_SHORT&&(te=s.RGB16UI),X===s.UNSIGNED_INT&&(te=s.RGB32UI),X===s.BYTE&&(te=s.RGB8I),X===s.SHORT&&(te=s.RGB16I),X===s.INT&&(te=s.RGB32I)),A===s.RGBA_INTEGER&&(X===s.UNSIGNED_BYTE&&(te=s.RGBA8UI),X===s.UNSIGNED_SHORT&&(te=s.RGBA16UI),X===s.UNSIGNED_INT&&(te=s.RGBA32UI),X===s.BYTE&&(te=s.RGBA8I),X===s.SHORT&&(te=s.RGBA16I),X===s.INT&&(te=s.RGBA32I)),A===s.RGB&&(X===s.UNSIGNED_SHORT&&Me&&(te=Me.RGB16_EXT),X===s.SHORT&&Me&&(te=Me.RGB16_SNORM_EXT),X===s.UNSIGNED_INT_5_9_9_9_REV&&(te=s.RGB9_E5),X===s.UNSIGNED_INT_10F_11F_11F_REV&&(te=s.R11F_G11F_B10F)),A===s.RGBA){const ne=xe?Ca:ft.getTransfer(se);X===s.FLOAT&&(te=s.RGBA32F),X===s.HALF_FLOAT&&(te=s.RGBA16F),X===s.UNSIGNED_BYTE&&(te=ne===wt?s.SRGB8_ALPHA8:s.RGBA8),X===s.UNSIGNED_SHORT&&Me&&(te=Me.RGBA16_EXT),X===s.SHORT&&Me&&(te=Me.RGBA16_SNORM_EXT),X===s.UNSIGNED_SHORT_4_4_4_4&&(te=s.RGBA4),X===s.UNSIGNED_SHORT_5_5_5_1&&(te=s.RGB5_A1)}return(te===s.R16F||te===s.R32F||te===s.RG16F||te===s.RG32F||te===s.RGBA16F||te===s.RGBA32F)&&e.get("EXT_color_buffer_float"),te}function v(L,A){let X;return L?A===null||A===Yn||A===Es?X=s.DEPTH24_STENCIL8:A===wn?X=s.DEPTH32F_STENCIL8:A===ur&&(X=s.DEPTH24_STENCIL8,$e("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===Yn||A===Es?X=s.DEPTH_COMPONENT24:A===wn?X=s.DEPTH_COMPONENT32F:A===ur&&(X=s.DEPTH_COMPONENT16),X}function S(L,A){return w(L)===!0||L.isFramebufferTexture&&L.minFilter!==Ot&&L.minFilter!==un?Math.log2(Math.max(A.width,A.height))+1:L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?A.mipmaps.length:1}function I(L){const A=new WeakRef(L);n.get(L).__ref=A,p.add(A),x.register(L,A,A)}function C(L){const A=n.get(L).__ref;A!==void 0&&(p.delete(A),x.unregister(A))}function D(L){T(L.target)}function U(L){N(L.target)}function T(L){L.removeEventListener("dispose",D),C(L),H(L),L.isVideoTexture&&h.delete(L),L.isHTMLTexture&&d.delete(L)}function N(L){L.removeEventListener("dispose",U),C(L),Q(L)}function F(){for(const L of p){const A=L.deref();A!==void 0&&(A.isRenderTarget===!0?N(A):T(A))}p.clear(),d.clear()}function H(L){const A=n.get(L);if(A.__webglInit===void 0)return;const X=L.source,le=f.get(X);if(le){const se=le[A.__cacheKey];se.usedTimes--,se.usedTimes===0&&V(L),Object.keys(le).length===0&&f.delete(X)}n.remove(L)}function V(L){const A=n.get(L);s.deleteTexture(A.__webglTexture);const X=L.source,le=f.get(X);delete le[A.__cacheKey],a.memory.textures--}function Q(L){const A=n.get(L);A.__depthDisposeCallback&&A.__depthDisposeCallback();const X=L.depthTexture;if(X&&X.renderTarget===L&&T(X),L.isWebGLCubeRenderTarget)for(let se=0;se<6;se++){if(Array.isArray(A.__webglFramebuffer[se]))for(let xe=0;xe<A.__webglFramebuffer[se].length;xe++)s.deleteFramebuffer(A.__webglFramebuffer[se][xe]);else s.deleteFramebuffer(A.__webglFramebuffer[se]);A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer[se])}else{if(Array.isArray(A.__webglFramebuffer))for(let se=0;se<A.__webglFramebuffer.length;se++)s.deleteFramebuffer(A.__webglFramebuffer[se]);else s.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&s.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&s.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let se=0;se<A.__webglColorRenderbuffer.length;se++)A.__webglColorRenderbuffer[se]&&s.deleteRenderbuffer(A.__webglColorRenderbuffer[se]);A.__webglDepthRenderbuffer&&s.deleteRenderbuffer(A.__webglDepthRenderbuffer)}const le=L.textures;for(let se=0,xe=le.length;se<xe;se++){const Me=n.get(le[se]);Me.__webglTexture&&(s.deleteTexture(Me.__webglTexture),a.memory.textures--),n.remove(le[se])}n.remove(L)}let j=0;function J(){j=0}function ue(){return j}function oe(L){j=L}function K(){const L=j;return L>=i.maxTextures&&$e("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+i.maxTextures),j+=1,L}function $(L){const A=[];return A.push(L.wrapS),A.push(L.wrapT),A.push(L.wrapR||0),A.push(L.magFilter),A.push(L.minFilter),A.push(L.anisotropy),A.push(L.internalFormat),A.push(L.format),A.push(L.type),A.push(L.generateMipmaps),A.push(L.mipmapsAutoUpdate),A.push(L.premultiplyAlpha),A.push(L.flipY),A.push(L.unpackAlignment),A.push(L.colorSpace),A.join()}function de(L,A){const X=n.get(L);if(L.isVideoTexture&&zt(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&X.__version!==L.version){const le=L.image;if(le===null)$e("WebGLRenderer: Texture marked for update but no image data found.");else if(le.complete===!1)$e("WebGLRenderer: Texture marked for update but image is incomplete");else{pe(X,L,A);return}}else L.isExternalTexture&&(X.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,X.__webglTexture,s.TEXTURE0+A)}function Pe(L,A){const X=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&X.__version!==L.version){pe(X,L,A);return}else L.isExternalTexture&&(X.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(s.TEXTURE_2D_ARRAY,X.__webglTexture,s.TEXTURE0+A)}function He(L,A){const X=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&X.__version!==L.version){pe(X,L,A);return}t.bindTexture(s.TEXTURE_3D,X.__webglTexture,s.TEXTURE0+A)}function Ee(L,A){const X=n.get(L);if(L.version>0&&X.__version!==L.version){Ne(X,L,A);return}t.bindTexture(s.TEXTURE_CUBE_MAP,X.__webglTexture,s.TEXTURE0+A)}const Ve={[hr]:s.REPEAT,[ri]:s.CLAMP_TO_EDGE,[Xo]:s.MIRRORED_REPEAT},Nt={[Ot]:s.NEAREST,[Za]:s.NEAREST_MIPMAP_NEAREST,[Nc]:s.NEAREST_MIPMAP_LINEAR,[un]:s.LINEAR,[pf]:s.LINEAR_MIPMAP_NEAREST,[ws]:s.LINEAR_MIPMAP_LINEAR},We={[vf]:s.NEVER,[Lu]:s.ALWAYS,[_f]:s.LESS,[Pu]:s.LEQUAL,[Mf]:s.EQUAL,[Nu]:s.GEQUAL,[yf]:s.GREATER,[Sf]:s.NOTEQUAL};function rt(L,A){let X=A.magFilter,le=A.minFilter;if(A.type===wn&&A.format!==hi&&A.format!==ti&&e.has("OES_texture_float_linear")===!1&&((X!==Ot||le!==Ot&&le!==Za)&&ai("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),X=Ot,le=le!==Ot&&le!==un&&A.mipmaps.length>0?Za:Ot),s.texParameteri(L,s.TEXTURE_WRAP_S,Ve[A.wrapS]),s.texParameteri(L,s.TEXTURE_WRAP_T,Ve[A.wrapT]),(L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY)&&s.texParameteri(L,s.TEXTURE_WRAP_R,Ve[A.wrapR]),s.texParameteri(L,s.TEXTURE_MAG_FILTER,Nt[X]),s.texParameteri(L,s.TEXTURE_MIN_FILTER,Nt[le]),A.compareFunction&&(s.texParameteri(L,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(L,s.TEXTURE_COMPARE_FUNC,We[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Ot||A.minFilter!==Nc&&A.minFilter!==ws||A.type===wn&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){const se=e.get("EXT_texture_filter_anisotropic");s.texParameterf(L,se.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,i.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function pt(L,A){let X=!1;L.__webglInit===void 0&&(L.__webglInit=!0,A.addEventListener("dispose",D),I(A));const le=A.source;let se=f.get(le);se===void 0&&(se={},f.set(le,se));const xe=$(A);if(xe!==L.__cacheKey){se[xe]===void 0&&(se[xe]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,X=!0),se[xe].usedTimes++;const Me=se[L.__cacheKey];Me!==void 0&&(se[L.__cacheKey].usedTimes--,Me.usedTimes===0&&V(A)),L.__cacheKey=xe,L.__webglTexture=se[xe].texture}return X}function ae(L,A,X){return Math.floor(Math.floor(L/X)/A)}function ve(L,A,X,le){const xe=L.updateRanges;if(xe.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,A.width,A.height,X,le,A.data);else{xe.sort((Ie,z)=>Ie.start-z.start);let Me=0;for(let Ie=1;Ie<xe.length;Ie++){const z=xe[Me],ee=xe[Ie],ce=z.start+z.count,fe=ae(ee.start,A.width,4),we=ae(z.start,A.width,4);ee.start<=ce+1&&fe===we&&ae(ee.start+ee.count-1,A.width,4)===fe?z.count=Math.max(z.count,ee.start+ee.count-z.start):(++Me,xe[Me]=ee)}xe.length=Me+1;const te=t.getParameter(s.UNPACK_ROW_LENGTH),ne=t.getParameter(s.UNPACK_SKIP_PIXELS),_e=t.getParameter(s.UNPACK_SKIP_ROWS);t.pixelStorei(s.UNPACK_ROW_LENGTH,A.width);for(let Ie=0,z=xe.length;Ie<z;Ie++){const ee=xe[Ie],ce=Math.floor(ee.start/4),fe=Math.ceil(ee.count/4),we=ce%A.width,Te=Math.floor(ce/A.width),qe=fe,he=1;t.pixelStorei(s.UNPACK_SKIP_PIXELS,we),t.pixelStorei(s.UNPACK_SKIP_ROWS,Te),t.texSubImage2D(s.TEXTURE_2D,0,we,Te,qe,he,X,le,A.data)}L.clearUpdateRanges(),t.pixelStorei(s.UNPACK_ROW_LENGTH,te),t.pixelStorei(s.UNPACK_SKIP_PIXELS,ne),t.pixelStorei(s.UNPACK_SKIP_ROWS,_e)}}function pe(L,A,X){let le=s.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(le=s.TEXTURE_2D_ARRAY),A.isData3DTexture&&(le=s.TEXTURE_3D);const se=pt(L,A),xe=A.source;t.bindTexture(le,L.__webglTexture,s.TEXTURE0+X);const Me=n.get(xe);if(xe.version!==Me.__version||se===!0){if(t.activeTexture(s.TEXTURE0+X),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){const he=ft.getPrimaries(ft.workingColorSpace),tt=A.colorSpace===ni?null:ft.getPrimaries(A.colorSpace),Fe=A.colorSpace===ni||he===tt?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Fe)}t.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment);let ne=M(A.image,!1,i.maxTextureSize);ne=Xe(A,ne);const _e=r.convert(A.format,A.colorSpace),Ie=r.convert(A.type);let z=b(A.internalFormat,_e,Ie,A.normalized,A.colorSpace,A.isVideoTexture);rt(le,A);let ee;const ce=A.mipmaps,fe=A.isVideoTexture!==!0,we=Me.__version===void 0||se===!0,Te=xe.dataReady,qe=S(A,ne);if(A.isDepthTexture)z=v(A.format===ti,A.type),we&&(fe?t.texStorage2D(s.TEXTURE_2D,1,z,ne.width,ne.height):t.texImage2D(s.TEXTURE_2D,0,z,ne.width,ne.height,0,_e,Ie,null));else if(A.isDataTexture)if(ce.length>0){fe&&we&&t.texStorage2D(s.TEXTURE_2D,qe,z,ce[0].width,ce[0].height);for(let he=0,tt=ce.length;he<tt;he++)ee=ce[he],fe?Te&&t.texSubImage2D(s.TEXTURE_2D,he,0,0,ee.width,ee.height,_e,Ie,ee.data):t.texImage2D(s.TEXTURE_2D,he,z,ee.width,ee.height,0,_e,Ie,ee.data);A.generateMipmaps=!1}else fe?(we&&t.texStorage2D(s.TEXTURE_2D,qe,z,ne.width,ne.height),Te&&ve(A,ne,_e,Ie)):t.texImage2D(s.TEXTURE_2D,0,z,ne.width,ne.height,0,_e,Ie,ne.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){fe&&we&&t.texStorage3D(s.TEXTURE_2D_ARRAY,qe,z,ce[0].width,ce[0].height,ne.depth);for(let he=0,tt=ce.length;he<tt;he++)if(ee=ce[he],A.format!==jn)if(_e!==null)if(fe){if(Te)if(A.layerUpdates.size>0){const Fe=_h(ee.width,ee.height,A.format,A.type);for(const Ae of A.layerUpdates){const it=ee.data.subarray(Ae*Fe/ee.data.BYTES_PER_ELEMENT,(Ae+1)*Fe/ee.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,he,0,0,Ae,ee.width,ee.height,1,_e,it)}}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,he,0,0,0,ee.width,ee.height,ne.depth,_e,ee.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,he,z,ee.width,ee.height,ne.depth,0,ee.data,0,0);else $e("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else fe?Te&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,he,0,0,0,ee.width,ee.height,ne.depth,_e,Ie,ee.data):t.texImage3D(s.TEXTURE_2D_ARRAY,he,z,ee.width,ee.height,ne.depth,0,_e,Ie,ee.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{fe&&we&&t.texStorage2D(s.TEXTURE_2D,qe,z,ce[0].width,ce[0].height);for(let he=0,tt=ce.length;he<tt;he++)ee=ce[he],A.format!==jn?_e!==null?fe?Te&&t.compressedTexSubImage2D(s.TEXTURE_2D,he,0,0,ee.width,ee.height,_e,ee.data):t.compressedTexImage2D(s.TEXTURE_2D,he,z,ee.width,ee.height,0,ee.data):$e("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):fe?Te&&t.texSubImage2D(s.TEXTURE_2D,he,0,0,ee.width,ee.height,_e,Ie,ee.data):t.texImage2D(s.TEXTURE_2D,he,z,ee.width,ee.height,0,_e,Ie,ee.data)}else if(A.isDataArrayTexture)if(fe){if(we&&t.texStorage3D(s.TEXTURE_2D_ARRAY,qe,z,ne.width,ne.height,ne.depth),Te)if(A.layerUpdates.size>0){const he=_h(ne.width,ne.height,A.format,A.type);for(const tt of A.layerUpdates){const Fe=ne.data.subarray(tt*he/ne.data.BYTES_PER_ELEMENT,(tt+1)*he/ne.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,tt,ne.width,ne.height,1,_e,Ie,Fe)}A.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,_e,Ie,ne.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,z,ne.width,ne.height,ne.depth,0,_e,Ie,ne.data);else if(A.isData3DTexture)fe?(we&&t.texStorage3D(s.TEXTURE_3D,qe,z,ne.width,ne.height,ne.depth),Te&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,_e,Ie,ne.data)):t.texImage3D(s.TEXTURE_3D,0,z,ne.width,ne.height,ne.depth,0,_e,Ie,ne.data);else if(A.isFramebufferTexture){if(we)if(fe)t.texStorage2D(s.TEXTURE_2D,qe,z,ne.width,ne.height);else{let he=ne.width,tt=ne.height;for(let Fe=0;Fe<qe;Fe++)t.texImage2D(s.TEXTURE_2D,Fe,z,he,tt,0,_e,Ie,null),he>>=1,tt>>=1}}else if(A.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){const he=s.canvas;if(he.getAttribute("content")!=="drawable"&&he.setAttribute("content","drawable"),ne.hasAttribute("drawable")||ne.setAttribute("drawable",""),ne.parentNode!==he){he.appendChild(ne),d.add(A),he.onpaint=it=>{const Ht=it.changedElements;for(const Pn of d)Ht.includes(Pn.image)&&(Pn.needsUpdate=!0)},he.requestPaint();return}let tt;try{tt=he.getElementImageDefaultSize(ne)}catch(it){if(it.name!=="InvalidStateError")throw it;he.requestPaint();return}const Fe=Math.ceil(tt.width),Ae=Math.ceil(tt.height);if(Fe===0||Ae===0)return;(we||L.__width!==Fe||L.__height!==Ae)&&(t.texImage2D(s.TEXTURE_2D,0,s.RGBA8,Fe,Ae,0,s.RGBA,s.UNSIGNED_BYTE,null),L.__width=Fe,L.__height=Ae),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,ne,{width:Fe,height:Ae}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ce.length>0){if(fe&&we){const he=Ye(ce[0]);t.texStorage2D(s.TEXTURE_2D,qe,z,he.width,he.height)}for(let he=0,tt=ce.length;he<tt;he++)ee=ce[he],fe?Te&&t.texSubImage2D(s.TEXTURE_2D,he,0,0,_e,Ie,ee):t.texImage2D(s.TEXTURE_2D,he,z,_e,Ie,ee);A.generateMipmaps=!1}else if(fe){if(we){const he=Ye(ne);t.texStorage2D(s.TEXTURE_2D,qe,z,he.width,he.height)}Te&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,_e,Ie,ne)}else t.texImage2D(s.TEXTURE_2D,0,z,_e,Ie,ne);w(A)&&A.mipmapsAutoUpdate===!0&&_(le),Me.__version=xe.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function Ne(L,A,X){if(A.image.length!==6)return;const le=pt(L,A),se=A.source;t.bindTexture(s.TEXTURE_CUBE_MAP,L.__webglTexture,s.TEXTURE0+X);const xe=n.get(se);if(se.version!==xe.__version||le===!0){t.activeTexture(s.TEXTURE0+X);const Me=ft.getPrimaries(ft.workingColorSpace),te=A.colorSpace===ni?null:ft.getPrimaries(A.colorSpace),ne=A.colorSpace===ni||Me===te?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(s.UNPACK_ALIGNMENT,A.unpackAlignment),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ne);const _e=A.isCompressedTexture||A.image[0].isCompressedTexture,Ie=A.image[0]&&A.image[0].isDataTexture,z=[];for(let Ae=0;Ae<6;Ae++)!_e&&!Ie?z[Ae]=M(A.image[Ae],!0,i.maxCubemapSize):z[Ae]=Ie?A.image[Ae].image:A.image[Ae],z[Ae]=Xe(A,z[Ae]);const ee=z[0],ce=r.convert(A.format,A.colorSpace),fe=r.convert(A.type);let we=b(A.internalFormat,ce,fe,A.normalized,A.colorSpace);const Te=A.isVideoTexture!==!0,qe=xe.__version===void 0||le===!0,he=se.dataReady;let tt=S(A,ee);rt(s.TEXTURE_CUBE_MAP,A);let Fe;if(A.isDepthTexture){if(we=v(A.format===ti,A.type),qe)if(Te)t.texStorage2D(s.TEXTURE_CUBE_MAP,1,we,ee.width,ee.height);else for(let Ae=0;Ae<6;Ae++)t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,we,ee.width,ee.height,0,ce,fe,null)}else if(_e){Te&&qe&&t.texStorage2D(s.TEXTURE_CUBE_MAP,tt,we,ee.width,ee.height);for(let Ae=0;Ae<6;Ae++){Fe=z[Ae].mipmaps;for(let it=0;it<Fe.length;it++){const Ht=Fe[it];A.format!==jn?ce!==null?Te?he&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,it,0,0,Ht.width,Ht.height,ce,Ht.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,it,we,Ht.width,Ht.height,0,Ht.data):$e("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Te?he&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,it,0,0,Ht.width,Ht.height,ce,fe,Ht.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,it,we,Ht.width,Ht.height,0,ce,fe,Ht.data)}}}else{if(Fe=A.mipmaps,Te&&qe){Fe.length>0&&tt++;const Ae=Ye(z[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,tt,we,Ae.width,Ae.height)}for(let Ae=0;Ae<6;Ae++)if(Ie){Te?he&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,z[Ae].width,z[Ae].height,ce,fe,z[Ae].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,we,z[Ae].width,z[Ae].height,0,ce,fe,z[Ae].data);for(let it=0;it<Fe.length;it++){const Pn=Fe[it].image[Ae].image;Te?he&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,it+1,0,0,Pn.width,Pn.height,ce,fe,Pn.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,it+1,we,Pn.width,Pn.height,0,ce,fe,Pn.data)}}else{Te?he&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,ce,fe,z[Ae]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,we,ce,fe,z[Ae]);for(let it=0;it<Fe.length;it++){const Ht=Fe[it];Te?he&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,it+1,0,0,ce,fe,Ht.image[Ae]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,it+1,we,ce,fe,Ht.image[Ae])}}}w(A)&&A.mipmapsAutoUpdate===!0&&_(s.TEXTURE_CUBE_MAP),xe.__version=se.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function be(L,A,X,le,se,xe){const Me=r.convert(X.format,X.colorSpace),te=r.convert(X.type),ne=b(X.internalFormat,Me,te,X.normalized,X.colorSpace),_e=n.get(A),Ie=n.get(X);if(Ie.__renderTarget=A,!_e.__hasExternalTextures){const z=Math.max(1,A.width>>xe),ee=Math.max(1,A.height>>xe);se===s.TEXTURE_3D||se===s.TEXTURE_2D_ARRAY?t.texImage3D(se,xe,ne,z,ee,A.depth,0,Me,te,null):t.texImage2D(se,xe,ne,z,ee,0,Me,te,null)}t.bindFramebuffer(s.FRAMEBUFFER,L),ge(A)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,le,se,Ie.__webglTexture,0,Tt(A)):(se===s.TEXTURE_2D||se>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&se<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,le,se,Ie.__webglTexture,xe),t.bindFramebuffer(s.FRAMEBUFFER,null)}function Je(L,A,X){if(s.bindRenderbuffer(s.RENDERBUFFER,L),A.depthBuffer){const le=A.depthTexture,se=le&&le.isDepthTexture?le.type:null,xe=v(A.stencilBuffer,se),Me=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ge(A)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Tt(A),xe,A.width,A.height):X?s.renderbufferStorageMultisample(s.RENDERBUFFER,Tt(A),xe,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,xe,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Me,s.RENDERBUFFER,L)}else{const le=A.textures;for(let se=0;se<le.length;se++){const xe=le[se],Me=r.convert(xe.format,xe.colorSpace),te=r.convert(xe.type),ne=b(xe.internalFormat,Me,te,xe.normalized,xe.colorSpace);ge(A)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Tt(A),ne,A.width,A.height):X?s.renderbufferStorageMultisample(s.RENDERBUFFER,Tt(A),ne,A.width,A.height):s.renderbufferStorage(s.RENDERBUFFER,ne,A.width,A.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Oe(L,A,X){const le=A.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(s.FRAMEBUFFER,L),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const se=n.get(A.depthTexture);se.__renderTarget=A;const xe=le?A.depthTexture.image[0]:A.depthTexture.image;(!se.__webglTexture||xe.width!==A.width||xe.height!==A.height)&&(xe.width=A.width,xe.height=A.height,A.depthTexture.needsUpdate=!0),le?Ee(A.depthTexture,0):de(A.depthTexture,0);const Me=se.__webglTexture,te=Tt(A),ne=le?s.TEXTURE_CUBE_MAP_POSITIVE_X+X:s.TEXTURE_2D,_e=A.depthTexture.format===ti?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(A.depthTexture.format===hi)ge(A)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,_e,ne,Me,0,te):s.framebufferTexture2D(s.FRAMEBUFFER,_e,ne,Me,0);else if(A.depthTexture.format===ti)ge(A)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,_e,ne,Me,0,te):s.framebufferTexture2D(s.FRAMEBUFFER,_e,ne,Me,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function lt(L){const A=n.get(L),X=L.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==L.depthTexture){const le=L.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),le){const se=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,le.removeEventListener("dispose",se)};le.addEventListener("dispose",se),A.__depthDisposeCallback=se}A.__boundDepthTexture=le}if(L.depthTexture&&!A.__autoAllocateDepthBuffer)if(X)for(let le=0;le<6;le++)Oe(A.__webglFramebuffer[le],L,le);else L.texture.mipmaps.length>0?Oe(A.__webglFramebuffer[0],L,0):Oe(A.__webglFramebuffer,L,0);else if(X){A.__webglDepthbuffer=[];for(let le=0;le<6;le++)if(t.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer[le]),A.__webglDepthbuffer[le]===void 0)A.__webglDepthbuffer[le]=s.createRenderbuffer(),Je(A.__webglDepthbuffer[le],L,!1);else{const se=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,xe=A.__webglDepthbuffer[le];s.bindRenderbuffer(s.RENDERBUFFER,xe),s.framebufferRenderbuffer(s.FRAMEBUFFER,se,s.RENDERBUFFER,xe)}}else if(L.texture.mipmaps.length>0?t.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=s.createRenderbuffer(),Je(A.__webglDepthbuffer,L,!1);else{const se=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,xe=A.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,xe),s.framebufferRenderbuffer(s.FRAMEBUFFER,se,s.RENDERBUFFER,xe)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function ut(L,A,X){const le=n.get(L);A!==void 0&&be(le.__webglFramebuffer,L,L.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),X!==void 0&&lt(L)}function _t(L){const A=L.texture,X=n.get(L),le=n.get(A);L.addEventListener("dispose",U),I(L);const se=L.textures,xe=L.isWebGLCubeRenderTarget===!0,Me=se.length>1;if(Me||(le.__webglTexture===void 0&&(le.__webglTexture=s.createTexture()),le.__version=A.version,a.memory.textures++),xe){X.__webglFramebuffer=[];for(let te=0;te<6;te++)if(A.mipmaps.length>0){X.__webglFramebuffer[te]=[];for(let ne=0;ne<A.mipmaps.length;ne++)X.__webglFramebuffer[te][ne]=s.createFramebuffer()}else X.__webglFramebuffer[te]=s.createFramebuffer()}else{if(A.mipmaps.length>0){X.__webglFramebuffer=[];for(let te=0;te<A.mipmaps.length;te++)X.__webglFramebuffer[te]=s.createFramebuffer()}else X.__webglFramebuffer=s.createFramebuffer();if(Me)for(let te=0,ne=se.length;te<ne;te++){const _e=n.get(se[te]);_e.__webglTexture===void 0&&(_e.__webglTexture=s.createTexture(),a.memory.textures++)}if(L.samples>0&&ge(L)===!1){X.__webglMultisampledFramebuffer=s.createFramebuffer(),X.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let te=0;te<se.length;te++){const ne=se[te];X.__webglColorRenderbuffer[te]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,X.__webglColorRenderbuffer[te]);const _e=r.convert(ne.format,ne.colorSpace),Ie=r.convert(ne.type),z=b(ne.internalFormat,_e,Ie,ne.normalized,ne.colorSpace,L.isXRRenderTarget===!0),ee=Tt(L);s.renderbufferStorageMultisample(s.RENDERBUFFER,ee,z,L.width,L.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+te,s.RENDERBUFFER,X.__webglColorRenderbuffer[te])}s.bindRenderbuffer(s.RENDERBUFFER,null),L.depthBuffer&&(X.__webglDepthRenderbuffer=s.createRenderbuffer(),Je(X.__webglDepthRenderbuffer,L,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(xe){t.bindTexture(s.TEXTURE_CUBE_MAP,le.__webglTexture),rt(s.TEXTURE_CUBE_MAP,A);for(let te=0;te<6;te++)if(A.mipmaps.length>0)for(let ne=0;ne<A.mipmaps.length;ne++)be(X.__webglFramebuffer[te][ne],L,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+te,ne);else be(X.__webglFramebuffer[te],L,A,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+te,0);w(A)?_(s.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}else if(Me){for(let te=0,ne=se.length;te<ne;te++){const _e=se[te],Ie=n.get(_e);let z=s.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(z=L.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(z,Ie.__webglTexture),rt(z,_e),be(X.__webglFramebuffer,L,_e,s.COLOR_ATTACHMENT0+te,z,0),w(_e)&&_(z)}t.unbindTexture()}else{let te=s.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(te=L.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(te,le.__webglTexture),rt(te,A),A.mipmaps.length>0)for(let ne=0;ne<A.mipmaps.length;ne++)be(X.__webglFramebuffer[ne],L,A,s.COLOR_ATTACHMENT0,te,ne);else be(X.__webglFramebuffer,L,A,s.COLOR_ATTACHMENT0,te,0);w(A)?_(te):A.mipmaps.length>0&&s.texParameteri(te,s.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}L.depthBuffer&&lt(L)}function G(L){const A=L.textures;for(let X=0,le=A.length;X<le;X++){const se=A[X];if(w(se)&&se.mipmapsAutoUpdate===!0){const xe=y(L),Me=n.get(se).__webglTexture;t.bindTexture(xe,Me),_(xe),t.unbindTexture()}}}const Gt=[];function ct(L){if(L.samples>0){if(ge(L)===!1){const A=L.textures,X=L.width,le=L.height;let se=s.COLOR_BUFFER_BIT;const xe=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Me=n.get(L),te=A.length>1;if(te)for(let _e=0;_e<A.length;_e++)t.bindFramebuffer(s.FRAMEBUFFER,Me.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+_e,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,Me.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+_e,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,Me.__webglMultisampledFramebuffer),L.texture.mipmaps.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,Me.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,Me.__webglFramebuffer);for(let _e=0;_e<A.length;_e++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(se|=s.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(se|=s.STENCIL_BUFFER_BIT)),te){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Me.__webglColorRenderbuffer[_e]);const Ie=n.get(A[_e]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Ie,0)}s.blitFramebuffer(0,0,X,le,0,0,X,le,se,s.NEAREST),c===!0&&(Gt.length=0,Gt.push(s.COLOR_ATTACHMENT0+_e),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&Gt.push(xe),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Gt))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),te)for(let _e=0;_e<A.length;_e++){t.bindFramebuffer(s.FRAMEBUFFER,Me.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+_e,s.RENDERBUFFER,Me.__webglColorRenderbuffer[_e]);const Ie=n.get(A[_e]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,Me.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+_e,s.TEXTURE_2D,Ie,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,Me.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&c){const A=L.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[A])}}}function Tt(L){return Math.min(i.maxSamples,L.samples)}function ge(L){const A=n.get(L);return L.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function zt(L){const A=a.render.frame;h.get(L)!==A&&(h.set(L,A),L.update())}function Xe(L,A){const X=L.colorSpace,le=L.format,se=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||X!==Ra&&X!==ni&&(ft.getTransfer(X)===wt?(le!==jn||se!==bn)&&$e("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):vt("WebGLTextures: Unsupported texture color space:",X)),A}function Ye(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(l.width=L.naturalWidth||L.width,l.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(l.width=L.displayWidth,l.height=L.displayHeight):(l.width=L.width,l.height=L.height),l}this.allocateTextureUnit=K,this.resetTextureUnits=J,this.getTextureUnits=ue,this.setTextureUnits=oe,this.setTexture2D=de,this.setTexture2DArray=Pe,this.setTexture3D=He,this.setTextureCube=Ee,this.rebindTextures=ut,this.setupRenderTarget=_t,this.updateRenderTargetMipmap=G,this.updateMultisampleRenderTarget=ct,this.setupDepthRenderbuffer=lt,this.setupFrameBufferTexture=be,this.useMultisampledRTT=ge,this.dispose=F}function Lv(s,e){function t(n,i=ni){let r;const a=ft.getTransfer(i);if(n===bn)return s.UNSIGNED_BYTE;if(n===Vl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Wl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Tu)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Au)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===wu)return s.BYTE;if(n===Eu)return s.SHORT;if(n===ur)return s.UNSIGNED_SHORT;if(n===Hl)return s.INT;if(n===Yn)return s.UNSIGNED_INT;if(n===wn)return s.FLOAT;if(n===fn)return s.HALF_FLOAT;if(n===Ru)return s.ALPHA;if(n===Cu)return s.RGB;if(n===jn)return s.RGBA;if(n===hi)return s.DEPTH_COMPONENT;if(n===ti)return s.DEPTH_STENCIL;if(n===Ha)return s.RED;if(n===Xl)return s.RED_INTEGER;if(n===Wi)return s.RG;if(n===ql)return s.RG_INTEGER;if(n===jl)return s.RGBA_INTEGER;if(n===fa||n===pa||n===ma||n===ga)if(a===wt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===fa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ga)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===fa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===pa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ma)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ga)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===qo||n===jo||n===Yo||n===$o)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===qo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===jo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Yo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===$o)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ko||n===Zo||n===Jo||n===Qo||n===el||n===Ea||n===tl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ko||n===Zo)return a===wt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Jo)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Qo)return r.COMPRESSED_R11_EAC;if(n===el)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ea)return r.COMPRESSED_RG11_EAC;if(n===tl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===nl||n===il||n===sl||n===rl||n===al||n===ol||n===ll||n===cl||n===hl||n===ul||n===dl||n===fl||n===pl||n===ml)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===nl)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===il)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===sl)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===rl)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===al)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ol)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ll)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===cl)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===hl)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ul)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===dl)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===fl)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===pl)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ml)return a===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===gl||n===xl||n===vl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===gl)return a===wt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===xl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===vl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===_l||n===Ml||n===Ta||n===yl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===_l)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ml)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ta)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===yl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Es?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}const Iv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Dv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Uv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new ju(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new dn({vertexShader:Iv,fragmentShader:Dv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new me(new kn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class zv extends Yi{constructor(e,t){super();const n=this;let i=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,d=null,u=null,f=null,p=null;const x=typeof XRWebGLBinding<"u",m=new Uv,g={},M=t.getContextAttributes();let w=null,_=null;const y=[],b=[],v=new ie;let S=null,I=null;const C=new mn;C.viewport=new Dt;const D=new mn;D.viewport=new Dt;const U=[C,D],T=new H0;let N=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let de=y[$];return de===void 0&&(de=new lo,y[$]=de),de.getTargetRaySpace()},this.getControllerGrip=function($){let de=y[$];return de===void 0&&(de=new lo,y[$]=de),de.getGripSpace()},this.getHand=function($){let de=y[$];return de===void 0&&(de=new lo,y[$]=de),de.getHandSpace()};function H($){const de=b.indexOf($.inputSource);if(de===-1)return;const Pe=y[de];Pe!==void 0&&(Pe.update($.inputSource,$.frame,l||a),Pe.dispatchEvent({type:$.type,data:$.inputSource}))}function V(){i.removeEventListener("select",H),i.removeEventListener("selectstart",H),i.removeEventListener("selectend",H),i.removeEventListener("squeeze",H),i.removeEventListener("squeezestart",H),i.removeEventListener("squeezeend",H),i.removeEventListener("end",V),i.removeEventListener("inputsourceschange",Q);for(let $=0;$<y.length;$++){const de=b[$];de!==null&&(b[$]=null,y[$].disconnect(de))}N=null,F=null,m.reset();for(const $ in g)delete g[$];if(e.setRenderTarget(w),f=null,u=null,d=null,i=null,_=null,K.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(v.width,v.height,!1),I!==null){const $=I.camera;$.fov=I.fov,$.zoom=I.zoom,$.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&$e("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,n.isPresenting===!0&&$e("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function($){l=$},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&x&&(d=new XRWebGLBinding(i,t)),d},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function($){if(i=$,i!==null){if(w=e.getRenderTarget(),i.addEventListener("select",H),i.addEventListener("selectstart",H),i.addEventListener("selectend",H),i.addEventListener("squeeze",H),i.addEventListener("squeezestart",H),i.addEventListener("squeezeend",H),i.addEventListener("end",V),i.addEventListener("inputsourceschange",Q),M.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(v),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Pe=null,He=null,Ee=null;M.depth&&(Ee=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Pe=M.stencil?ti:hi,He=M.stencil?Es:Yn);const Ve={colorFormat:t.RGBA8,depthFormat:Ee,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(Ve),i.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),_=new pn(u.textureWidth,u.textureHeight,{format:jn,type:bn,depthTexture:new As(u.textureWidth,u.textureHeight,He,void 0,void 0,void 0,void 0,void 0,void 0,Pe),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{const Pe={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,t,Pe),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new pn(f.framebufferWidth,f.framebufferHeight,{format:jn,type:bn,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await i.requestReferenceSpace(o),K.setContext(i),K.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Q($){for(let de=0;de<$.removed.length;de++){const Pe=$.removed[de],He=b.indexOf(Pe);He>=0&&(b[He]=null,y[He].disconnect(Pe))}for(let de=0;de<$.added.length;de++){const Pe=$.added[de];let He=b.indexOf(Pe);if(He===-1){for(let Ve=0;Ve<y.length;Ve++)if(Ve>=b.length){b.push(Pe),He=Ve;break}else if(b[Ve]===null){b[Ve]=Pe,He=Ve;break}if(He===-1)break}const Ee=y[He];Ee&&Ee.connect(Pe)}}function j($,de){de===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(de.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(i===null)return;let de=$.near,Pe=$.far;m.texture!==null&&(m.depthNear>0&&(de=m.depthNear),m.depthFar>0&&(Pe=m.depthFar)),T.near=D.near=C.near=de,T.far=D.far=C.far=Pe,(N!==T.near||F!==T.far)&&(i.updateRenderState({depthNear:T.near,depthFar:T.far}),N=T.near,F=T.far),T.layers.mask=$.layers.mask|6,C.layers.mask=T.layers.mask&-5,D.layers.mask=T.layers.mask&-3;const He=$.parent,Ee=T.cameras;j(T,He);for(let Ve=0;Ve<Ee.length;Ve++)j(Ee[Ve],He);T.projectionMatrix.copy(C.projectionMatrix),T.projectionMatrixInverse.copy(C.projectionMatrixInverse),I===null&&$.isPerspectiveCamera&&(I={camera:$,fov:$.fov,zoom:$.zoom}),J($,T,He)};function J($,de,Pe){Pe===null?$.matrix.copy(de.matrixWorld):($.matrix.copy(Pe.matrixWorld),$.matrix.invert(),$.matrix.multiply(de.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(de.projectionMatrix),$.projectionMatrixInverse.copy(de.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=Sl*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return T},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function($){c=$,u!==null&&(u.fixedFoveation=$),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=$)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(T)},this.getCameraTexture=function($){return g[$]};let ue=null;function oe($,de){if(h=de.getViewerPose(l||a),p=de,h!==null){const Pe=h.views;f!==null&&(e.setRenderTargetFramebuffer(_,f.framebuffer),e.setRenderTarget(_));let He=!1;Pe.length!==T.cameras.length&&(T.cameras.length=0,He=!0);for(let We=0;We<Pe.length;We++){const rt=Pe[We];let pt=null;if(f!==null)pt=f.getViewport(rt);else{const ve=d.getViewSubImage(u,rt);pt=ve.viewport,We===0&&(e.setRenderTargetTextures(_,ve.colorTexture,ve.depthStencilTexture),e.setRenderTarget(_))}let ae=U[We];ae===void 0&&(ae=new mn,ae.layers.enable(We),ae.viewport=new Dt,U[We]=ae),ae.matrix.fromArray(rt.transform.matrix),ae.matrix.decompose(ae.position,ae.quaternion,ae.scale),ae.projectionMatrix.fromArray(rt.projectionMatrix),ae.projectionMatrixInverse.copy(ae.projectionMatrix).invert(),ae.viewport.set(pt.x,pt.y,pt.width,pt.height),We===0&&(T.matrix.copy(ae.matrix),T.matrix.decompose(T.position,T.quaternion,T.scale)),He===!0&&T.cameras.push(ae)}const Ee=i.enabledFeatures;if(Ee&&Ee.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){d=n.getBinding();const We=d.getDepthInformation(Pe[0]);We&&We.isValid&&We.texture&&m.init(We,i.renderState)}if(Ee&&Ee.includes("camera-access")&&x){e.state.unbindTexture(),d=n.getBinding();for(let We=0;We<Pe.length;We++){const rt=Pe[We].camera;if(rt){let pt=g[rt];pt||(pt=new ju,g[rt]=pt);const ae=d.getCameraImage(rt);pt.sourceTexture=ae}}}}for(let Pe=0;Pe<y.length;Pe++){const He=b[Pe],Ee=y[Pe];He!==null&&Ee!==void 0&&Ee.update(He,de,l||a)}ue&&ue($,de),de.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:de}),p=null}const K=new ad;K.setAnimationLoop(oe),this.setAnimationLoop=function($){ue=$},this.dispose=function(){}}}const Fv=new bt,xd=new Ze;xd.set(-1,0,0,0,1,0,0,0,1);function kv(s,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,td(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function i(m,g,M,w,_){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),d(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),u(m,g),g.isMeshPhysicalMaterial&&f(m,g,_)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(a(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?c(m,g,M,w):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Jt&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Jt&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const M=e.get(g),w=M.envMap,_=M.envMapRotation;w&&(m.envMap.value=w,m.envMapRotation.value.setFromMatrix4(Fv.makeRotationFromEuler(_)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(xd),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function a(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,M,w){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*M,m.scale.value=w*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function d(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function u(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,M){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Jt&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){const M=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Ov(s,e,t,n){let i={},r={};function a(M,w){const _=w.program;n.uniformBlockBinding(M,_,i[M.id])}function o(M,w){let _=i[M.id];_===void 0&&(p(M),_=c(M),i[M.id]=_,M.addEventListener("dispose",m));const y=w.program;n.updateUBOMapping(M,y);const b=e.render.frame;r[M.id]!==b&&(l(M),r[M.id]=b)}function c(M){const w=s.createBuffer(),_=M.__size,y=M.usage;return s.bindBuffer(s.UNIFORM_BUFFER,w),s.bufferData(s.UNIFORM_BUFFER,_,y),s.bindBuffer(s.UNIFORM_BUFFER,null),w}function l(M){const w=i[M.id],_=M.uniforms,y=M.__cache;s.bindBuffer(s.UNIFORM_BUFFER,w);for(let b=0,v=_.length;b<v;b++){const S=_[b];if(Array.isArray(S))for(let I=0,C=S.length;I<C;I++)h(S[I],b,I,y);else h(S,b,0,y)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(M,w,_,y){if(u(M,w,_,y)===!0){const b=M.__offset,v=M.value;if(Array.isArray(v)){let S=0;for(let I=0;I<v.length;I++){const C=v[I],D=x(C,!0);d(C,M.__data,S),S+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else d(v,M.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,b,M.__data)}}function d(M,w,_){typeof M=="number"||typeof M=="boolean"?w[_]=M:M.isMatrix3?(w[_]=M.elements[0],w[_+1]=M.elements[1],w[_+2]=M.elements[2],w[_+3]=0,w[_+4]=M.elements[3],w[_+5]=M.elements[4],w[_+6]=M.elements[5],w[_+7]=0,w[_+8]=M.elements[6],w[_+9]=M.elements[7],w[_+10]=M.elements[8],w[_+11]=0):ArrayBuffer.isView(M)?w.set(M.subarray(0,w.length-_),_):M.toArray(w,_)}function u(M,w,_,y){const b=M.value,v=w+"_"+_;if(Array.isArray(b)){y[v]===void 0&&(y[v]=[]);const S=y[v];let I=!1;for(let C=0;C<b.length;C++)f(b[C],S,C)===!0&&(I=!0);return I}return f(b,y,v)}function f(M,w,_){if(w[_]===void 0)return typeof M=="number"||typeof M=="boolean"?w[_]=M:ArrayBuffer.isView(M)?w[_]=M.slice():w[_]=M.clone(),!0;{const y=w[_];if(typeof M=="number"||typeof M=="boolean"){if(y!==M)return w[_]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(y.equals(M)===!1)return y.copy(M),!0}}return!1}function p(M){const w=M.uniforms;let _=0;const y=16;for(let v=0,S=w.length;v<S;v++){const I=Array.isArray(w[v])?w[v]:[w[v]];for(let C=0,D=I.length;C<D;C++){const U=I[C],T=Array.isArray(U.value)?U.value:[U.value],N=Array.isArray(w[v])||Array.isArray(U.value);let F=_;for(let V=0,Q=T.length;V<Q;V++){const j=T[V],J=x(j,N),ue=_%y,oe=ue%J.boundary,K=ue+oe;_+=oe,K!==0&&y-K<J.storage&&(_+=y-K),V===0&&(F=_),_+=J.storage}const H=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new H((_-F)/Float32Array.BYTES_PER_ELEMENT),U.__offset=F}}const b=_%y;return b>0&&(_+=y-b),M.__size=_,M.__cache={},this}function x(M,w){const _={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(_.boundary=4,_.storage=4):M.isVector2?(_.boundary=8,_.storage=8):M.isVector3||M.isColor?(_.boundary=16,_.storage=12):M.isVector4?(_.boundary=16,_.storage=16):M.isMatrix3?(_.boundary=16,_.storage=48):M.isMatrix4?(_.boundary=16,_.storage=64):M.isTexture?$e("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(_.boundary=16,_.storage=M.byteLength):$e("WebGLRenderer: Unsupported uniform value type.",M),w===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function m(M){const w=M.target;w.removeEventListener("dispose",m),s.deleteBuffer(i[w.id]),delete i[w.id],delete r[w.id]}function g(){for(const M in i)s.deleteBuffer(i[M]);i={},r={}}return{bind:a,update:o,dispose:g}}const Bv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Wn=null;function Gv(){return Wn===null&&(Wn=new Jl(Bv,16,16,Wi,fn),Wn.name="DFG_LUT",Wn.minFilter=un,Wn.magFilter=un,Wn.wrapS=ri,Wn.wrapT=ri,Wn.generateMipmaps=!1,Wn.needsUpdate=!0),Wn}class lc{constructor(e={}){const{canvas:t=wf(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=bn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const x=f,m=new Set([jl,ql,Xl]),g=new Set([bn,Yn,ur,Es,Vl,Wl]),M=new Uint32Array(4),w=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[],intensity:[]};let y=null,b=null;const v=[],S=[];let I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=li,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const C=this;let D=!1,U=null,T=null,N=null,F=null;this._outputColorSpace=Bt;let H=0,V=0,Q=null,j=-1,J=null;const ue=new Dt,oe=new Dt;let K=null;const $=new Ke(0);let de=0,Pe=t.width,He=t.height,Ee=1,Ve=null,Nt=null;const We=new Dt(0,0,Pe,He),rt=new Dt(0,0,Pe,He);let pt=!1;const ae=new fr,ve=new Ql;let pe=!1,Ne=!1;const be=new bt,Je=new k,Oe=new Dt,lt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ut=!1;function _t(){return Q===null?Ee:1}let G=n;function Gt(R,B){return t.getContext(R,B)}let ct,Tt,ge,zt,Xe,Ye,L,A,X,le,se,xe,Me,te,ne,_e,Ie,z,ee,ce,fe,we,Te;try{const R={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Dl}`),t.addEventListener("webglcontextlost",tt,!1),t.addEventListener("webglcontextrestored",Fe,!1),t.addEventListener("webglcontextcreationerror",Ae,!1),G===null){const B="webgl2";if(G=Gt(B,R),G===null)throw Gt(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}qe()}catch(R){throw t.removeEventListener("webglcontextlost",tt,!1),t.removeEventListener("webglcontextrestored",Fe,!1),t.removeEventListener("webglcontextcreationerror",Ae,!1),vt("WebGLRenderer: "+R.message),R}function qe(){ct=new Xg(G),ct.init(),fe=new Lv(G,ct),Tt=new Dg(G,ct,e,fe),ge=new Pv(G,ct),Tt.reversedDepthBuffer&&u&&ge.buffers.depth.setReversed(!0),T=G.createFramebuffer(),N=G.createFramebuffer(),F=G.createFramebuffer(),zt=new Yg(G),Xe=new gv,Ye=new Nv(G,ct,ge,Xe,Tt,fe,zt),L=new Wg(C),A=new q0(G),we=new Lg(G,A),X=new qg(G,A,zt,we),le=new Kg(G,X,A,we,zt),z=new $g(G,Tt,Ye),ne=new Ug(Xe),se=new mv(C,L,ct,Tt,we,ne),xe=new kv(C,Xe),Me=new vv,te=new wv(ct),Ie=new Ng(C,L,ge,le,p,c),_e=new Cv(C,le,Tt),Te=new Ov(G,zt,Tt,ge),ee=new Ig(G,ct,zt),ce=new jg(G,ct,zt),zt.programs=se.programs,C.capabilities=Tt,C.extensions=ct,C.properties=Xe,C.renderLists=Me,C.shadowMap=_e,C.state=ge,C.info=zt}x!==bn&&(I=new Jg(x,t.width,t.height,o,i,r));const he=new zv(C,G);this.xr=he,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){const R=ct.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){const R=ct.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return Ee},this.setPixelRatio=function(R){R===void 0||R===Ee||(Ee=R,this.setSize(Pe,He,!1))},this.getSize=function(R){return R.set(Pe,He)},this.setSize=function(R,B,Z=!0){if(he.isPresenting){$e("WebGLRenderer: Can't change size while VR device is presenting.");return}Pe=R,He=B,t.width=Math.floor(R*Ee),t.height=Math.floor(B*Ee),Z===!0&&(t.style.width=R+"px",t.style.height=B+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,R,B)},this.getDrawingBufferSize=function(R){return R.set(Pe*Ee,He*Ee).floor()},this.setDrawingBufferSize=function(R,B,Z){Pe=R,He=B,Ee=Z,t.width=Math.floor(R*Z),t.height=Math.floor(B*Z),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,R,B)},this.setEffects=function(R){if(x===bn){vt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let B=0;B<R.length;B++)if(R[B].isOutputPass===!0){$e("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(ue)},this.getViewport=function(R){return R.copy(We)},this.setViewport=function(R,B,Z,q){R.isVector4?We.set(R.x,R.y,R.z,R.w):We.set(R,B,Z,q),ge.viewport(ue.copy(We).multiplyScalar(_t()).round())},this.getScissor=function(R){return R.copy(rt)},this.setScissor=function(R,B,Z,q){R.isVector4?rt.set(R.x,R.y,R.z,R.w):rt.set(R,B,Z,q),ge.scissor(oe.copy(rt).multiplyScalar(_t()).round())},this.getScissorTest=function(){return pt},this.setScissorTest=function(R){ge.setScissorTest(pt=R)},this.setOpaqueSort=function(R){Ve=R},this.setTransparentSort=function(R){Nt=R},this.getClearColor=function(R){return R.copy(Ie.getClearColor())},this.setClearColor=function(){Ie.setClearColor(...arguments)},this.getClearAlpha=function(){return Ie.getClearAlpha()},this.setClearAlpha=function(){Ie.setClearAlpha(...arguments)},this.clear=function(R=!0,B=!0,Z=!0){let q=0;if(R){let Y=!1;if(Q!==null){const ye=Q.texture.format;Y=m.has(ye)}if(Y){const ye=Q.texture.type,De=g.has(ye),Se=Ie.getClearColor(),Ce=Ie.getClearAlpha(),Be=Se.r,je=Se.g,dt=Se.b;De?(M[0]=Be,M[1]=je,M[2]=dt,M[3]=Ce,G.clearBufferuiv(G.COLOR,0,M)):(w[0]=Be,w[1]=je,w[2]=dt,w[3]=Ce,G.clearBufferiv(G.COLOR,0,w))}else q|=G.COLOR_BUFFER_BIT}B&&(q|=G.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Z&&(q|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),q!==0&&G.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),U=R},this.dispose=function(){t.removeEventListener("webglcontextlost",tt,!1),t.removeEventListener("webglcontextrestored",Fe,!1),t.removeEventListener("webglcontextcreationerror",Ae,!1),I!==null&&I.dispose(),Ie.dispose(),Me.dispose(),te.dispose(),Ye.dispose(),Xe.dispose(),L.dispose(),le.dispose(),X.dispose(),we.dispose(),Te.dispose(),se.dispose(),he.dispose(),he.removeEventListener("sessionstart",vc),he.removeEventListener("sessionend",_c),Ci.stop()};function tt(R){R.preventDefault(),Na("WebGLRenderer: Context Lost."),D=!0}function Fe(){Na("WebGLRenderer: Context Restored."),D=!1;const R=zt.autoReset,B=_e.enabled,Z=_e.autoUpdate,q=_e.needsUpdate,Y=_e.type;qe(),zt.autoReset=R,_e.enabled=B,_e.autoUpdate=Z,_e.needsUpdate=q,_e.type=Y}function Ae(R){vt("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function it(R){const B=R.target;B.removeEventListener("dispose",it),Ht(B)}function Ht(R){Pn(R),Xe.remove(R)}function Pn(R){const B=Xe.get(R).programs;B!==void 0&&(B.forEach(function(Z){se.releaseProgram(Z)}),(R.isShaderMaterial||R.isNodeMaterial)&&se.releaseShaderCache(R))}this.renderBufferDirect=function(R,B,Z,q,Y,ye){B===null&&(B=lt);const De=Y.isMesh&&Y.matrixWorld.determinantAffine()<0,Se=zd(R,B,Z,q,Y);ge.setMaterial(q,De);let Ce=Z.index,Be=1;if(q.wireframe===!0){if(Ce=X.getWireframeAttribute(Z),Ce===void 0)return;Be=2}const je=Z.drawRange,dt=Z.attributes.position;let ze=je.start*Be,ht=(je.start+je.count)*Be;ye!==null&&(ze=Math.max(ze,ye.start*Be),ht=Math.min(ht,(ye.start+ye.count)*Be)),Ce!==null?(ze=Math.max(ze,0),ht=Math.min(ht,Ce.count)):dt!=null&&(ze=Math.max(ze,0),ht=Math.min(ht,dt.count));const Ft=ht-ze;if(Ft<0||Ft===1/0)return;we.setup(Y,q,Se,Z,Ce);let Ct,At=ee;if(Ce!==null&&(Ct=A.get(Ce),At=ce,At.setIndex(Ct)),Y.isMesh)q.wireframe===!0?(ge.setLineWidth(q.wireframeLinewidth*_t()),At.setMode(G.LINES)):At.setMode(G.TRIANGLES);else if(Y.isLine){let Qt=q.linewidth;Qt===void 0&&(Qt=1),ge.setLineWidth(Qt*_t()),Y.isLineSegments?At.setMode(G.LINES):Y.isLineLoop?At.setMode(G.LINE_LOOP):At.setMode(G.LINE_STRIP)}else Y.isPoints?At.setMode(G.POINTS):Y.isSprite&&At.setMode(G.TRIANGLES);if(Y.isBatchedMesh)if(ct.get("WEBGL_multi_draw"))At.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{const Qt=Y._multiDrawStarts,Ue=Y._multiDrawCounts,ln=Y._multiDrawCount,St=Ce?A.get(Ce).bytesPerElement:1,Pi=Xe.get(q).currentProgram.getUniforms();for(let en=0;en<ln;en++)Pi.setValue(G,"_gl_DrawID",en),At.render(Qt[en]/St,Ue[en])}else if(Y.isInstancedMesh)At.renderInstances(ze,Ft,Y.count);else if(Z.isInstancedBufferGeometry){const Qt=Z._maxInstanceCount!==void 0?Z._maxInstanceCount:1/0,Ue=Math.min(Z.instanceCount,Qt);At.renderInstances(ze,Ft,Ue)}else At.render(ze,Ft)};function xc(R,B,Z,q){U!==null&&R.isNodeMaterial&&U.setObject(q,R),pe===!0&&ne.setState(R,Z,!1),R.transparent===!0&&R.side===rn&&R.forceSinglePass===!1?(R.side=Jt,R.needsUpdate=!0,Bs(R,B,q),R.side=Hi,R.needsUpdate=!0,Bs(R,B,q),R.side=rn):Bs(R,B,q)}this.compile=function(R,B,Z=null){Z===null&&(Z=R),U!==null&&U.renderStart(R,B,Z),b=te.get(Z),b.init(B),S.push(b),Z.traverseVisible(function(Y){Y.isLight&&Y.layers.test(B.layers)&&(b.pushLight(Y),Y.castShadow&&b.pushShadow(Y))}),R!==Z&&R.traverseVisible(function(Y){Y.isLight&&Y.layers.test(B.layers)&&(b.pushLight(Y),Y.castShadow&&b.pushShadow(Y))}),b.setupLights(),U!==null&&U.updateLights(b.state.lightsArray),Ne=this.localClippingEnabled,pe=ne.init(this.clippingPlanes,Ne),pe===!0&&ne.setGlobalState(this.clippingPlanes,B),U!==null&&_e.render(b.state.shadowsArray,Z,B);const q=new Set;return R.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;const ye=Y.material;if(ye)if(Array.isArray(ye))for(let De=0;De<ye.length;De++){const Se=ye[De];xc(Se,Z,B,Y),q.add(Se)}else xc(ye,Z,B,Y),q.add(ye)}),b=S.pop(),U!==null&&U.renderEnd(),q},this.compileAsync=function(R,B,Z=null){const q=this.compile(R,B,Z);return new Promise(Y=>{function ye(){if(q.forEach(function(De){const Ce=Xe.get(De).currentProgram;(Ce===void 0||Ce.isReady())&&q.delete(De)}),q.size===0){Y(R);return}setTimeout(ye,10)}ct.get("KHR_parallel_shader_compile")!==null?ye():setTimeout(ye,10)})};let $a=null;function Dd(R){$a&&$a(R)}function vc(){Ci.stop()}function _c(){Ci.start()}const Ci=new ad;Ci.setAnimationLoop(Dd),typeof self<"u"&&Ci.setContext(self),this.setAnimationLoop=function(R){$a=R,he.setAnimationLoop(R),R===null?Ci.stop():Ci.start()},he.addEventListener("sessionstart",vc),he.addEventListener("sessionend",_c),this.render=function(R,B){if(B!==void 0&&B.isCamera!==!0){vt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;U!==null&&U.renderStart(R,B);const Z=he.enabled===!0&&he.isPresenting===!0,q=I!==null&&(Q===null||Z)&&I.begin(C,Q);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),he.enabled===!0&&he.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(he.cameraAutoUpdate===!0&&he.updateCamera(B),B=he.getCamera()),R.isScene===!0&&R.onBeforeRender(C,R,B,Q),b=te.get(R,S.length),b.init(B),b.state.textureUnits=Ye.getTextureUnits(),S.push(b),be.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),B.isArrayCamera?ve.setFromArrayCamera(B):ae.setFromProjectionMatrix(be,Bn,B.reversedDepth),Ne=this.localClippingEnabled,pe=ne.init(this.clippingPlanes,Ne),y=Me.get(R,v.length),y.init(),v.push(y),this.info.render.frame++,he.enabled===!0&&he.isPresenting===!0){const De=C.xr.getDepthSensingMesh();De!==null&&Ka(De,B,-1/0,C.sortObjects)}Ka(R,B,0,C.sortObjects),y.finish(),U!==null&&U.updateLights(b.state.lightsArray),C.sortObjects===!0&&y.sort(Ve,Nt),ut=he.enabled===!1||he.isPresenting===!1||he.hasDepthSensing()===!1,ut&&Ie.addToRenderList(y,R),this.info.autoReset===!0&&this.info.reset(),pe===!0&&ne.beginShadows();const Y=b.state.shadowsArray;if(_e.render(Y,R,B),pe===!0&&ne.endShadows(),(q&&I.hasRenderPass())===!1){const De=y.opaque,Se=y.transmissive;if(b.setupLights(),B.isArrayCamera){const Ce=B.cameras;if(Se.length>0)for(let Be=0,je=Ce.length;Be<je;Be++){const dt=Ce[Be];yc(De,Se,R,dt)}ut&&Ie.render(R);for(let Be=0,je=Ce.length;Be<je;Be++){const dt=Ce[Be];Mc(y,R,dt,dt.viewport)}}else Se.length>0&&yc(De,Se,R,B),ut&&Ie.render(R),Mc(y,R,B)}Q!==null&&V===0&&(Ye.updateMultisampleRenderTarget(Q),Ye.updateRenderTargetMipmap(Q)),q&&I.end(C),R.isScene===!0&&R.onAfterRender(C,R,B),we.resetDefaultState(),j=-1,J=null,S.pop(),S.length>0?(b=S[S.length-1],Ye.setTextureUnits(b.state.textureUnits),pe===!0&&ne.setGlobalState(C.clippingPlanes,b.state.camera)):b=null,v.pop(),v.length>0?y=v[v.length-1]:y=null,U!==null&&U.renderEnd()};function Ka(R,B,Z,q){if(R.visible===!1)return;if(R.layers.test(B.layers)){if(R.isGroup)Z=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(B);else if(R.isLight)b.pushLight(R),R.castShadow&&b.pushShadow(R);else if(R.isSprite){const De=B.isArrayCamera?ve:ae;if(!R.frustumCulled||R.intersectsFrustum(De)){q&&Oe.setFromMatrixPosition(R.matrixWorld).applyMatrix4(be);const Se=le.update(R),Ce=R.material;Ce.visible&&y.push(R,Se,Ce,Z,Oe.z,null,B)}}else if(R.isMesh||R.isLine||R.isPoints){const De=B.isArrayCamera?ve:ae;if(!R.frustumCulled||R.intersectsFrustum(De)){const Se=le.update(R),Ce=R.material;if(q&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),Oe.copy(R.boundingSphere.center)):(Se.boundingSphere===null&&Se.computeBoundingSphere(),Oe.copy(Se.boundingSphere.center)),Oe.applyMatrix4(R.matrixWorld).applyMatrix4(be)),Array.isArray(Ce)){const Be=Se.groups;for(let je=0,dt=Be.length;je<dt;je++){const ze=Be[je],ht=Ce[ze.materialIndex];ht&&ht.visible&&y.push(R,Se,ht,Z,Oe.z,ze,B)}}else Ce.visible&&y.push(R,Se,Ce,Z,Oe.z,null,B)}}}const ye=R.children;for(let De=0,Se=ye.length;De<Se;De++)Ka(ye[De],B,Z,q)}function Mc(R,B,Z,q){const{opaque:Y,transmissive:ye,transparent:De}=R;b.setupLightsView(Z),pe===!0&&ne.setGlobalState(C.clippingPlanes,Z),q&&ge.viewport(ue.copy(q)),Y.length>0&&Sr(Y,B,Z),ye.length>0&&Sr(ye,B,Z),De.length>0&&Sr(De,B,Z),ge.buffers.depth.setTest(!0),ge.buffers.depth.setMask(!0),ge.buffers.color.setMask(!0),ge.setPolygonOffset(!1)}function yc(R,B,Z,q){if((Z.isScene===!0?Z.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[q.id]===void 0){const ze=ct.has("EXT_color_buffer_half_float")||ct.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[q.id]=new pn(1,1,{generateMipmaps:!0,type:ze?fn:bn,minFilter:ws,samples:Math.max(4,Tt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ft.workingColorSpace})}const ye=b.state.transmissionRenderTarget[q.id],De=q.viewport||ue;ye.setSize(De.z*C.transmissionResolutionScale,De.w*C.transmissionResolutionScale);const Se=C.getRenderTarget(),Ce=C.getActiveCubeFace(),Be=C.getActiveMipmapLevel();C.setRenderTarget(ye),C.getClearColor($),de=C.getClearAlpha(),de<1&&C.setClearColor(16777215,.5),C.clear(),ut&&Ie.render(Z);const je=C.toneMapping;C.toneMapping=li;const dt=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),b.setupLightsView(q),pe===!0&&ne.setGlobalState(C.clippingPlanes,q),Sr(R,Z,q),Ye.updateMultisampleRenderTarget(ye),Ye.updateRenderTargetMipmap(ye),ct.has("WEBGL_multisampled_render_to_texture")===!1){let ze=!1;for(let ht=0,Ft=B.length;ht<Ft;ht++){const Ct=B[ht],{object:At,geometry:Qt,material:Ue,group:ln}=Ct;if(Ue.side===rn&&At.layers.test(q.layers)){const St=Ue.side;Ue.side=Jt,Ue.needsUpdate=!0,Sc(At,Z,q,Qt,Ue,ln),Ue.side=St,Ue.needsUpdate=!0,ze=!0}}ze===!0&&(Ye.updateMultisampleRenderTarget(ye),Ye.updateRenderTargetMipmap(ye))}C.setRenderTarget(Se,Ce,Be),C.setClearColor($,de),dt!==void 0&&(q.viewport=dt),C.toneMapping=je}function Sr(R,B,Z){const q=B.isScene===!0?B.overrideMaterial:null;for(let Y=0,ye=R.length;Y<ye;Y++){const De=R[Y],{object:Se,geometry:Ce,group:Be}=De;let je=De.material;je.allowOverride===!0&&q!==null&&(je=q),Se.layers.test(Z.layers)&&Sc(Se,B,Z,Ce,je,Be)}}function Sc(R,B,Z,q,Y,ye){U!==null&&Y.isNodeMaterial&&U.setObject(R,Y),R.onBeforeRender(C,B,Z,q,Y,ye),R.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),Y.onBeforeRender(C,B,Z,q,R,ye),Y.transparent===!0&&Y.side===rn&&Y.forceSinglePass===!1?(Y.side=Jt,Y.needsUpdate=!0,C.renderBufferDirect(Z,B,q,Y,R,ye),Y.side=Hi,Y.needsUpdate=!0,C.renderBufferDirect(Z,B,q,Y,R,ye),Y.side=rn):C.renderBufferDirect(Z,B,q,Y,R,ye),R.onAfterRender(C,B,Z,q,Y,ye)}function bc(R){let B=0;for(const Z of R)Z.texture!==null&&B++;return B}function Bs(R,B,Z){B.isScene!==!0&&(B=lt);const q=Xe.get(R),Y=b.state.lights,ye=b.state.shadowsArray,De=Y.state.version,Se=se.getParameters(R,Y.state,ye,B,Z,b.state.lightProbeGridArray),Ce=se.getProgramCacheKey(Se);let Be=q.programs;q.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?B.environment:null,q.fog=B.fog;const je=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;q.envMap=L.get(R.envMap||q.environment,je),q.envMapRotation=q.environment!==null&&R.envMap===null?B.environmentRotation:R.envMapRotation,Be===void 0&&(R.addEventListener("dispose",it),Be=new Map,q.programs=Be,q.programVariants=new Map);let dt=Be.get(Ce);if(dt!==void 0){if(q.currentProgram===dt&&q.lightsStateVersion===De)return Ec(R,Se),dt}else Se.uniforms=se.getUniforms(R),U!==null&&R.isNodeMaterial&&U.build(R,Z,Se),R.onBeforeCompile(Se,C),dt=se.acquireProgram(Se,Ce),Be.set(Ce,dt),q.uniforms=Se.uniforms;const ze=q.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(ze.clippingPlanes=ne.uniform),Ec(R,Se),q.needsLights=kd(R),q.lightsStateVersion=De,q.needsLights&&(ze.ambientLightColor.value=Y.state.ambient,ze.sunLights.value=Y.state.sun,ze.sunLightShadows.value=Y.state.sunShadow,ze.directionalLights.value=Y.state.directional,ze.directionalLightShadows.value=Y.state.directionalShadow,ze.spotLights.value=Y.state.spot,ze.spotLightShadows.value=Y.state.spotShadow,ze.rectAreaLights.value=Y.state.rectArea,ze.ltc_1.value=Y.state.rectAreaLTC1,ze.ltc_2.value=Y.state.rectAreaLTC2,ze.pointLights.value=Y.state.point,ze.pointLightShadows.value=Y.state.pointShadow,ze.hemisphereLights.value=Y.state.hemi,ze.sunShadowMatrix.value=Y.state.sunShadowMatrix,ze.sunShadowCascade.value=Y.state.sunShadowCascade,ze.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,ze.spotLightMatrix.value=Y.state.spotLightMatrix,ze.spotLightMap.value=Y.state.spotLightMap,ze.pointShadowMatrix.value=Y.state.pointShadowMatrix),q.numLightProbeGrids=bc(b.state.lightProbeGridArray),q.currentProgram=dt,q.uniformsList=null,dt}function Ud(R,B,Z,q,Y){const ye=Xe.get(R),De=ye.currentProgram.id+","+q+","+Y;let Se=ye.programVariants.get(De);return Se===void 0?(Se=Bs(R,B,Z),ye.programVariants.set(De,Se)):(ye.currentProgram=Se,ye.uniformsList=null,ye.outputColorSpace=q,ye.toneMapping=Y),Se}function wc(R){if(R.uniformsList===null){const B=R.currentProgram.getUniforms();R.uniformsList=xa.seqWithValue(B.seq,R.uniforms)}return R.uniformsList}function Ec(R,B){const Z=Xe.get(R);Z.outputColorSpace=B.outputColorSpace,Z.batching=B.batching,Z.batchingColor=B.batchingColor,Z.instancing=B.instancing,Z.instancingColor=B.instancingColor,Z.instancingMorph=B.instancingMorph,Z.skinning=B.skinning,Z.morphTargets=B.morphTargets,Z.morphNormals=B.morphNormals,Z.morphColors=B.morphColors,Z.morphTargetsCount=B.morphTargetsCount,Z.numClippingPlanes=B.numClippingPlanes,Z.numIntersection=B.numClipIntersection,Z.vertexAlphas=B.vertexAlphas,Z.vertexTangents=B.vertexTangents,Z.toneMapping=B.toneMapping}function zd(R,B,Z,q,Y){B.isScene!==!0&&(B=lt),Ye.resetTextureUnits();const ye=B.fog,De=q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial?B.environment:null,Se=Q===null?C.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:ft.workingColorSpace,Ce=q.isMeshStandardMaterial||q.isMeshLambertMaterial&&!q.envMap||q.isMeshPhongMaterial&&!q.envMap,Be=L.get(q.envMap||De,Ce),je=q.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,dt=!!Z.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),ze=!!Z.morphAttributes.position,ht=!!Z.morphAttributes.normal,Ft=!!Z.morphAttributes.color;let Ct=li;q.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(Ct=C.toneMapping);const At=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,Qt=At!==void 0?At.length:0,Ue=Xe.get(q),ln=b.state.lights;if(pe===!0&&(Ne===!0||R!==J)){const Lt=R===J&&q.id===j;ne.setState(q,R,Lt)}let St=!1,Pi=!1;q.version===Ue.__version?Ue.needsLights&&Ue.lightsStateVersion!==ln.state.version||Y.isBatchedMesh&&Ue.batching===!1||!Y.isBatchedMesh&&Ue.batching===!0||Y.isBatchedMesh&&Ue.batchingColor===!0&&Y._colorsTexture===null||Y.isBatchedMesh&&Ue.batchingColor===!1&&Y._colorsTexture!==null||Y.isInstancedMesh&&Ue.instancing===!1||!Y.isInstancedMesh&&Ue.instancing===!0||Y.isSkinnedMesh&&Ue.skinning===!1||!Y.isSkinnedMesh&&Ue.skinning===!0||Y.isInstancedMesh&&Ue.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Ue.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Ue.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Ue.instancingMorph===!1&&Y.morphTexture!==null||Ue.envMap!==Be||q.fog===!0&&Ue.fog!==ye||Ue.numClippingPlanes!==void 0&&(Ue.numClippingPlanes!==ne.numPlanes||Ue.numIntersection!==ne.numIntersection)||Ue.vertexAlphas!==je||Ue.vertexTangents!==dt||Ue.morphTargets!==ze||Ue.morphNormals!==ht||Ue.morphColors!==Ft||Ue.morphTargetsCount!==Qt||Ue.numLightProbeGrids!==bc(b.state.lightProbeGridArray)?St=!0:(Ue.outputColorSpace!==Se||Ue.toneMapping!==Ct)&&(Pi=!0):(St=!0,Ue.__version=q.version);let en=Ue.currentProgram;(St===!0||Pi===!0)&&(en=Pi===!0?Ud(q,B,Y,Se,Ct):Bs(q,B,Y),U&&q.isNodeMaterial&&U.onUpdateProgram(q,en,Ue));let br=!1,mi=!1,Ni=!1;const xt=en.getUniforms(),Kt=Ue.uniforms;if(ge.useProgram(en.program)&&(br=!0,mi=!0,Ni=!0),q.id!==j&&(j=q.id,mi=!0),br||J!==R){ge.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),xt.setValue(G,"projectionMatrix",R.projectionMatrix),xt.setValue(G,"viewMatrix",R.matrixWorldInverse);const Wt=xt.map.cameraPosition;Wt!==void 0&&Wt.setValue(G,Je.setFromMatrixPosition(R.matrixWorld)),Tt.logarithmicDepthBuffer&&xt.setValue(G,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&xt.setValue(G,"isOrthographic",R.isOrthographicCamera===!0),J!==R&&(J=R,mi=!0,Ni=!0)}if(Ue.needsLights&&(ln.state.sunShadowMap.length>0&&xt.setValue(G,"sunShadowMap",ln.state.sunShadowMap,Ye),ln.state.directionalShadowMap.length>0&&xt.setValue(G,"directionalShadowMap",ln.state.directionalShadowMap,Ye),ln.state.spotShadowMap.length>0&&xt.setValue(G,"spotShadowMap",ln.state.spotShadowMap,Ye),ln.state.pointShadowMap.length>0&&xt.setValue(G,"pointShadowMap",ln.state.pointShadowMap,Ye)),Y.isSkinnedMesh){xt.setOptional(G,Y,"bindMatrix"),xt.setOptional(G,Y,"bindMatrixInverse");const Lt=Y.skeleton;Lt&&(Lt.boneTexture===null&&Lt.computeBoneTexture(),xt.setValue(G,"boneTexture",Lt.boneTexture,Ye))}Y.isBatchedMesh&&(xt.setOptional(G,Y,"batchingTexture"),xt.setValue(G,"batchingTexture",Y._matricesTexture,Ye),xt.setOptional(G,Y,"batchingIdTexture"),xt.setValue(G,"batchingIdTexture",Y._indirectTexture,Ye),xt.setOptional(G,Y,"batchingColorTexture"),Y._colorsTexture!==null&&xt.setValue(G,"batchingColorTexture",Y._colorsTexture,Ye));const Nn=Z.morphAttributes;if((Nn.position!==void 0||Nn.normal!==void 0||Nn.color!==void 0)&&z.update(Y,Z,en),(mi||Ue.receiveShadow!==Y.receiveShadow)&&(Ue.receiveShadow=Y.receiveShadow,xt.setValue(G,"receiveShadow",Y.receiveShadow)),(q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial)&&q.envMap===null&&B.environment!==null&&(Kt.envMapIntensity.value=B.environmentIntensity),Kt.dfgLUT!==void 0&&(Kt.dfgLUT.value=Gv()),mi){if(xt.setValue(G,"toneMappingExposure",C.toneMappingExposure),Ue.needsLights&&Fd(Kt,Ni),ye&&q.fog===!0&&xe.refreshFogUniforms(Kt,ye),xe.refreshMaterialUniforms(Kt,q,Ee,He,b.state.transmissionRenderTarget[R.id]),Ue.needsLights&&Ue.numLightProbeGrids>0){const Lt=_;let Wt=0;for(const Gn of b.state.lightProbeGridArray)Gn.texture!==null&&(Lt.textures[Wt]=Gn.texture,Lt.min[Wt]=Gn.boundingBox.min,Lt.max[Wt]=Gn.boundingBox.max,Lt.resolution[Wt]=Gn.resolution,Lt.intensity[Wt]=Gn.intensity,Wt++);for(const Gn in Lt)Lt[Gn].length=Wt;Kt.probesSH.value=Lt.textures,Kt.probesMin.value=Lt.min,Kt.probesMax.value=Lt.max,Kt.probesResolution.value=Lt.resolution,Kt.probesIntensity.value=Lt.intensity}xa.upload(G,wc(Ue),Kt,Ye)}if(q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(xa.upload(G,wc(Ue),Kt,Ye),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&xt.setValue(G,"center",Y.center),xt.setValue(G,"modelViewMatrix",Y.modelViewMatrix),xt.setValue(G,"normalMatrix",Y.normalMatrix),xt.setValue(G,"modelMatrix",Y.matrixWorld),q.uniformsGroups!==void 0){const Lt=q.uniformsGroups;for(let Wt=0,Gn=Lt.length;Wt<Gn;Wt++){const Ac=Lt[Wt];Te.update(Ac,en),Te.bind(Ac,en)}}return en}function Fd(R,B){R.ambientLightColor.needsUpdate=B,R.sunLights.needsUpdate=B,R.sunLightShadows.needsUpdate=B,R.directionalLights.needsUpdate=B,R.directionalLightShadows.needsUpdate=B,R.pointLights.needsUpdate=B,R.pointLightShadows.needsUpdate=B,R.spotLights.needsUpdate=B,R.spotLightShadows.needsUpdate=B,R.rectAreaLights.needsUpdate=B,R.hemisphereLights.needsUpdate=B}function kd(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return H},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return Q},this.setRenderTargetTextures=function(R,B,Z){const q=Xe.get(R);q.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),Xe.get(R.texture).__webglTexture=B,Xe.get(R.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:Z,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,B){const Z=Xe.get(R);Z.__webglFramebuffer=B,Z.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(R,B=0,Z=0){Q=R,H=B,V=Z;let q=null,Y=!1,ye=!1;if(R){const Se=Xe.get(R);if(Se.__useDefaultFramebuffer!==void 0){ge.bindFramebuffer(G.FRAMEBUFFER,Se.__webglFramebuffer),ue.copy(R.viewport),oe.copy(R.scissor),K=R.scissorTest,ge.viewport(ue),ge.scissor(oe),ge.setScissorTest(K),j=-1;return}else if(Se.__webglFramebuffer===void 0)Ye.setupRenderTarget(R);else if(Se.__hasExternalTextures)Ye.rebindTextures(R,Xe.get(R.texture).__webglTexture,Xe.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){const je=R.depthTexture;if(Se.__boundDepthTexture!==je){if(je!==null&&Xe.has(je)&&(R.width!==je.image.width||R.height!==je.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ye.setupDepthRenderbuffer(R)}}const Ce=R.texture;(Ce.isData3DTexture||Ce.isDataArrayTexture||Ce.isCompressedArrayTexture)&&(ye=!0);const Be=Xe.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Be[B])?q=Be[B][Z]:q=Be[B],Y=!0):R.samples>0&&Ye.useMultisampledRTT(R)===!1?q=Xe.get(R).__webglMultisampledFramebuffer:Array.isArray(Be)?q=Be[Z]:q=Be,ue.copy(R.viewport),oe.copy(R.scissor),K=R.scissorTest}else ue.copy(We).multiplyScalar(Ee).round(),oe.copy(rt).multiplyScalar(Ee).round(),K=pt;if(Z!==0&&(q=T),ge.bindFramebuffer(G.FRAMEBUFFER,q)&&ge.drawBuffers(R,q),ge.viewport(ue),ge.scissor(oe),ge.setScissorTest(K),Y){const Se=Xe.get(R.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+B,Se.__webglTexture,Z)}else if(ye){const Se=B;for(let Ce=0;Ce<R.textures.length;Ce++){const Be=Xe.get(R.textures[Ce]);G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0+Ce,Be.__webglTexture,Z,Se)}}else if(R!==null&&Z!==0){const Se=Xe.get(R.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,Se.__webglTexture,Z)}j=-1};function Tc(R){const B=Xe.get(R);return(B.__readFormat!==R.format||B.__readType!==R.type)&&(B.__readFormat=R.format,B.__readType=R.type,B.__formatReadable=Tt.textureFormatReadable(R.format),B.__typeReadable=Tt.textureTypeReadable(R.type)),B}this.readRenderTargetPixels=function(R,B,Z,q,Y,ye,De,Se=0){if(!(R&&R.isWebGLRenderTarget)){vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ce=Xe.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&De!==void 0&&(Ce=Ce[De]),Array.isArray(Ce)&&(Ce=Ce[0]),Ce){const Be=ge.getBoundFramebuffer(G.READ_FRAMEBUFFER);ge.bindFramebuffer(G.READ_FRAMEBUFFER,Ce);try{const je=R.textures[Se],dt=je.format,ze=je.type;R.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+Se);const ht=Tc(je);if(ht.__formatReadable===!1){vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ht.__typeReadable===!1){vt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=R.width-q&&Z>=0&&Z<=R.height-Y&&G.readPixels(B,Z,q,Y,fe.convert(dt),fe.convert(ze),ye)}finally{ge.bindFramebuffer(G.READ_FRAMEBUFFER,Be)}}},this.readRenderTargetPixelsAsync=async function(R,B,Z,q,Y,ye,De,Se=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ce=Xe.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&De!==void 0&&(Ce=Ce[De]),Array.isArray(Ce)&&(Ce=Ce[0]),Ce)if(B>=0&&B<=R.width-q&&Z>=0&&Z<=R.height-Y){const Be=ge.getBoundFramebuffer(G.READ_FRAMEBUFFER);ge.bindFramebuffer(G.READ_FRAMEBUFFER,Ce);const je=R.textures[Se],dt=je.format,ze=je.type;R.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+Se);const ht=Tc(je);if(ht.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ht.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ft=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,Ft),G.bufferData(G.PIXEL_PACK_BUFFER,ye.byteLength,G.STREAM_READ),G.readPixels(B,Z,q,Y,fe.convert(dt),fe.convert(ze),0),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),ge.bindFramebuffer(G.READ_FRAMEBUFFER,Be);const Ct=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);return G.flush(),await Ef(G,Ct,4),G.bindBuffer(G.PIXEL_PACK_BUFFER,Ft),G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,ye),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),G.deleteBuffer(Ft),G.deleteSync(Ct),ye}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,B=null,Z=0){const q=Math.pow(2,-Z),Y=Math.floor(R.image.width*q),ye=Math.floor(R.image.height*q),De=B!==null?B.x:0,Se=B!==null?B.y:0;Ye.setTexture2D(R,0),ge.activeTexture(G.TEXTURE0),G.copyTexSubImage2D(G.TEXTURE_2D,Z,0,0,De,Se,Y,ye),ge.unbindTexture()},this.copyTextureToTexture=function(R,B,Z=null,q=null,Y=0,ye=0){let De,Se,Ce,Be,je,dt,ze,ht,Ft;const Ct=R.isCompressedTexture?R.mipmaps[ye]:R.image;if(Z!==null)De=Z.max.x-Z.min.x,Se=Z.max.y-Z.min.y,Ce=Z.isBox3?Z.max.z-Z.min.z:1,Be=Z.min.x,je=Z.min.y,dt=Z.isBox3?Z.min.z:0;else{const xt=Math.pow(2,-Y);De=Math.floor(R.width*xt),Se=Math.floor(R.height*xt),R.isDataArrayTexture?Ce=Ct.depth:R.isData3DTexture?Ce=Math.floor(Ct.depth*xt):Ce=1,Be=0,je=0,dt=0}q!==null?(ze=q.x,ht=q.y,Ft=q.z):(ze=0,ht=0,Ft=0);const At=fe.convert(B.format),Qt=fe.convert(B.type);let Ue;B.isData3DTexture?(Ye.setTexture3D(B,0),Ue=G.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(Ye.setTexture2DArray(B,0),Ue=G.TEXTURE_2D_ARRAY):(Ye.setTexture2D(B,0),Ue=G.TEXTURE_2D),ge.activeTexture(G.TEXTURE0),ge.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,B.flipY),ge.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),ge.pixelStorei(G.UNPACK_ALIGNMENT,B.unpackAlignment);const ln=ge.getParameter(G.UNPACK_ROW_LENGTH),St=ge.getParameter(G.UNPACK_IMAGE_HEIGHT),Pi=ge.getParameter(G.UNPACK_SKIP_PIXELS),en=ge.getParameter(G.UNPACK_SKIP_ROWS),br=ge.getParameter(G.UNPACK_SKIP_IMAGES);ge.pixelStorei(G.UNPACK_ROW_LENGTH,Ct.width),ge.pixelStorei(G.UNPACK_IMAGE_HEIGHT,Ct.height),ge.pixelStorei(G.UNPACK_SKIP_PIXELS,Be),ge.pixelStorei(G.UNPACK_SKIP_ROWS,je),ge.pixelStorei(G.UNPACK_SKIP_IMAGES,dt);const mi=R.isDataArrayTexture||R.isData3DTexture,Ni=B.isDataArrayTexture||B.isData3DTexture;if(R.isDepthTexture){const xt=Xe.get(R),Kt=Xe.get(B),Nn=Xe.get(xt.__renderTarget),Lt=Xe.get(Kt.__renderTarget);ge.bindFramebuffer(G.READ_FRAMEBUFFER,Nn.__webglFramebuffer),ge.bindFramebuffer(G.DRAW_FRAMEBUFFER,Lt.__webglFramebuffer);for(let Wt=0;Wt<Ce;Wt++)mi&&(G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Xe.get(R).__webglTexture,Y,dt+Wt),G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Xe.get(B).__webglTexture,ye,Ft+Wt)),G.blitFramebuffer(Be,je,Be+De,je+Se,ze,ht,ze+De,ht+Se,G.DEPTH_BUFFER_BIT,G.NEAREST);ge.bindFramebuffer(G.READ_FRAMEBUFFER,null),ge.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else if(Y!==0||R.isRenderTargetTexture||Xe.has(R)){const xt=Xe.get(R),Kt=Xe.get(B);ge.bindFramebuffer(G.READ_FRAMEBUFFER,N),ge.bindFramebuffer(G.DRAW_FRAMEBUFFER,F);for(let Nn=0;Nn<Ce;Nn++)mi?G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,xt.__webglTexture,Y,dt+Nn):G.framebufferTexture2D(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,xt.__webglTexture,Y),Ni?G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Kt.__webglTexture,ye,Ft+Nn):G.framebufferTexture2D(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,Kt.__webglTexture,ye),Y!==0?G.blitFramebuffer(Be,je,Be+De,je+Se,ze,ht,ze+De,ht+Se,G.COLOR_BUFFER_BIT,G.NEAREST):Ni?G.copyTexSubImage3D(Ue,ye,ze,ht,Ft+Nn,Be,je,De,Se):G.copyTexSubImage2D(Ue,ye,ze,ht,Be,je,De,Se);ge.bindFramebuffer(G.READ_FRAMEBUFFER,null),ge.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else Ni?R.isDataTexture||R.isData3DTexture?G.texSubImage3D(Ue,ye,ze,ht,Ft,De,Se,Ce,At,Qt,Ct.data):B.isCompressedArrayTexture?G.compressedTexSubImage3D(Ue,ye,ze,ht,Ft,Ct.width,Ct.height,Ce,At,Ct.data):G.texSubImage3D(Ue,ye,ze,ht,Ft,De,Se,Ce,At,Qt,Ct):R.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,ye,ze,ht,De,Se,At,Qt,Ct.data):R.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,ye,ze,ht,Ct.width,Ct.height,At,Ct.data):G.texSubImage2D(G.TEXTURE_2D,ye,ze,ht,De,Se,At,Qt,Ct);ge.pixelStorei(G.UNPACK_ROW_LENGTH,ln),ge.pixelStorei(G.UNPACK_IMAGE_HEIGHT,St),ge.pixelStorei(G.UNPACK_SKIP_PIXELS,Pi),ge.pixelStorei(G.UNPACK_SKIP_ROWS,en),ge.pixelStorei(G.UNPACK_SKIP_IMAGES,br),ye===0&&B.generateMipmaps===!0&&B.mipmapsAutoUpdate===!0&&G.generateMipmap(Ue),ge.unbindTexture()},this.initRenderTarget=function(R){Xe.get(R).__webglFramebuffer===void 0&&Ye.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?Ye.setTextureCube(R,0):R.isData3DTexture?Ye.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?Ye.setTexture2DArray(R,0):Ye.setTexture2D(R,0),ge.unbindTexture()},this.resetState=function(){H=0,V=0,Q=null,ge.reset(),we.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=ft._getDrawingBufferColorSpace(e),t.unpackColorSpace=ft._getUnpackColorSpace()}}class vd extends Ts{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;const e=new pi;e.deleteAttribute("uv");const t=new Ge({side:Jt}),n=new Ge,i=new Gi(16777215,900,28,2);i.position.set(.418,16.199,.3),this.add(i);const r=new me(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);const a=new Zf(e,n,6),o=new jt;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);const c=new me(e,gs(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);const l=new me(e,gs(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);const h=new me(e,gs(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);const d=new me(e,gs(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);const u=new me(e,gs(20));u.position.set(3.235,11.486,-12.541),u.scale.set(2.5,2,.1),this.add(u);const f=new me(e,gs(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){super.dispose();const e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(const t of e)t.dispose()}}function gs(s){return new F0({color:0,emissive:16777215,emissiveIntensity:s})}const On=(...s)=>s,Hv=On([.5,0],[.55,.1],[.6,-.05],[.6,.15],[.55,.25],[.45,.3],[.35,.2],[.25,-.15],[.2,-.35],[.15,-.4],[.1,-.3],[.1,.1],[.1,.35],[.08,.45],[.08,.3],[.06,0],[.06,-.25],[.06,-.35]),Vv=On([.7,0],[.8,.05],[.9,0],[.95,-.1],[.9,-.2],[.75,-.25],[.55,-.2],[.35,.1],[.25,.35],[.2,.45],[.15,.4],[.12,.2],[.1,-.2],[.1,-.45],[.08,-.5],[.08,-.3],[.06,.1],[.06,.35],[.05,.4]),Wv=On([.85,0],[.95,.1],[1.05,.05],[1.1,-.1],[1,-.3],[.8,-.45],[.55,-.4],[.35,.2],[.3,.55],[.25,.65],[.2,.5],[.15,.1],[.12,-.35],[.1,-.6],[.1,-.55],[.08,-.2],[.08,.3],[.06,.55]),Xv=On([.6,0],[.65,.15],[.7,.25],[.6,.3],[.5,.15],[.4,-.1],[.3,-.3],[.25,-.35],[.2,-.2],[.15,.1],[.12,.3],[.1,.35],[.1,.15],[.08,-.15]),qv=On([1.6,.1]),zn=s=>({armorPen:.7,falloff:.06,penetration:1,recoilRandom:.12,kick:1,reloadAt:.7,draw:.6,range:25,reserve:s.mag*3,...s}),Le={moewe:zn({id:"moewe",name:"Möwe",kind:"pistol",slot:"secondary",price:200,team:0,damage:33,pellets:1,rpm:380,mag:12,auto:!1,moveSpeed:5.9,armorPen:.55,spread:{base:.18,move:2.2,air:6,crouch:.8,fire:.9,recover:4},recoil:qv,reload:2.1,killReward:300,silent:!0,range:20}),krabbe:zn({id:"krabbe",name:"Krabbe",kind:"pistol",slot:"secondary",price:200,team:1,damage:29,pellets:1,rpm:420,mag:18,auto:!1,moveSpeed:5.9,armorPen:.5,spread:{base:.3,move:2.6,air:6,crouch:.8,fire:1.1,recover:4},recoil:On([1.3,.15]),reload:2.2,killReward:300,range:18}),anker:zn({id:"anker",name:"Anker",kind:"pistol",slot:"secondary",price:700,damage:58,pellets:1,rpm:210,mag:7,auto:!1,moveSpeed:5.6,armorPen:.85,spread:{base:.15,move:3.4,air:7,crouch:.8,fire:2.8,recover:2.6},recoil:On([3.4,.3]),reload:2.3,killReward:300,kick:2.2,range:30}),stint:zn({id:"stint",name:"Stint",kind:"smg",slot:"primary",price:1200,damage:25,pellets:1,rpm:820,mag:30,auto:!0,moveSpeed:5.7,armorPen:.6,spread:{base:.5,move:.9,air:5,crouch:.85,fire:.18,recover:6},recoil:Hv,reload:2.3,killReward:600,range:16,falloff:.09}),kescher:zn({id:"kescher",name:"Kescher",kind:"shotgun",slot:"primary",price:1300,damage:18,pellets:9,rpm:75,mag:6,auto:!1,moveSpeed:5.4,armorPen:.6,spread:{base:4.2,move:.8,air:2,crouch:.95,fire:.5,recover:3},recoil:On([4,.4]),reload:.55,killReward:900,range:6,falloff:.22,shellReload:!0,kick:2.5}),lotse:zn({id:"lotse",name:"Lotse",kind:"rifle",slot:"primary",price:3e3,team:0,damage:32,pellets:1,rpm:680,mag:28,auto:!0,moveSpeed:5.4,armorPen:.75,spread:{base:.1,move:4.2,air:9,crouch:.75,fire:.22,recover:5},recoil:Vv,reload:2.6,killReward:300,range:40,falloff:.03,penetration:2}),brecher:zn({id:"brecher",name:"Brecher",kind:"rifle",slot:"primary",price:2800,team:1,damage:36,pellets:1,rpm:600,mag:30,auto:!0,moveSpeed:5.4,armorPen:.78,spread:{base:.14,move:4.6,air:9,crouch:.75,fire:.28,recover:4.6},recoil:Wv,reload:2.5,killReward:300,range:40,falloff:.035,penetration:2,headOneShotHelmet:!0}),dorn:zn({id:"dorn",name:"Dorn",kind:"sniper",slot:"primary",price:1800,damage:74,pellets:1,rpm:50,mag:8,auto:!1,moveSpeed:5.6,armorPen:.85,spread:{base:.04,move:2.2,air:8,crouch:.8,fire:3,recover:3},recoil:On([2.5,.2]),reload:3,killReward:300,range:80,falloff:.01,penetration:2,scope:40}),leuchtturm:zn({id:"leuchtturm",name:"Leuchtturm",kind:"sniper",slot:"primary",price:4700,damage:118,pellets:1,rpm:40,mag:5,auto:!1,moveSpeed:4.9,armorPen:.97,spread:{base:.02,move:6.5,air:14,crouch:.75,fire:5,recover:2},recoil:On([4.5,.2]),reload:3.6,killReward:100,range:120,falloff:0,penetration:3,scope:22,bodyLethal:!0,kick:3}),walross:zn({id:"walross",name:"Walross",kind:"mg",slot:"primary",price:4500,damage:34,pellets:1,rpm:720,mag:90,auto:!0,moveSpeed:4.9,armorPen:.78,spread:{base:.6,move:5,air:10,crouch:.7,fire:.12,recover:3.5},recoil:Xv,reload:4.8,killReward:300,range:35,falloff:.04,penetration:2,reserve:180}),messer:zn({id:"messer",name:"Austernmesser",kind:"knife",slot:"knife",price:0,damage:35,pellets:1,rpm:100,mag:0,auto:!0,moveSpeed:6.2,armorPen:.85,spread:{base:0,move:0,air:0,crouch:1,fire:0,recover:1},recoil:On([0,0]),reload:0,killReward:1500,range:1.6,reserve:0})},ra={0:"moewe",1:"krabbe"},Pt={nebel:{id:"nebel",name:"Nebelboje",price:300,fuse:1.6,radius:5.2,duration:16},blitz:{id:"blitz",name:"Blitzboje",price:200,fuse:1.4,radius:22,duration:2.6},spreng:{id:"spreng",name:"Sprengboje",price:300,fuse:1.6,radius:7,duration:0},brand:{id:"brand",name:"Brandöl",price:500,fuse:1.8,radius:3.4,duration:7},koeder:{id:"koeder",name:"Klangköder",price:50,fuse:1,radius:0,duration:6}},Pl=4,lr={vest:650,vestHelmet:1e3,kit:400},yt={walkShare:.52,crouchShare:.34,airAccel:8,airMax:.9,jumpVel:4.65,gravity:9.81,eye:1.65,eyeCrouch:1.15,height:1.82,heightCrouch:1.3,radius:.32,step:.55,fallSafe:4.5,fallDmgPerM:11,tagSlow:.45,tagTime:.35,waterSlow:.62,stepHear:22,crouchTime:.12},sn={start:800,max:16e3,win:3250,winObjective:3500,lossBase:1400,lossStep:500,lossMax:3400,plantDefuse:300,plantLossBonus:600},qt={buy:15,round:110,plant:3.2,fuse:40,defuse:10,defuseKit:5,end:5,flood:45,dmRespawn:2,tick:1/64},Fn={long:13,short:7,halfLong:12,halfShort:6,overtimeRounds:6,overtimeMoney:1e4},jv={head:4,chest:1,stomach:1.25,arm:1,legs:.75},_d={leicht:{react:[.55,.75],aimErr:3.4,aimSpeed:4.2,nades:.05,burst:3,tactics:0},normal:{react:[.35,.5],aimErr:1.9,aimSpeed:6.5,nades:.35,burst:4,tactics:1},schwer:{react:[.23,.33],aimErr:1.05,aimSpeed:9,nades:.7,burst:5,tactics:2},experte:{react:[.17,.24],aimErr:.6,aimSpeed:12,nades:.95,burst:6,tactics:3}},Fa={"#":{top:5.5,mat:"concrete",ch:"#"},W:{top:3.2,mat:"wood",ch:"W"},M:{top:3.2,mat:"metal",ch:"M"},".":{top:0,mat:"concrete",ch:"."},A:{top:0,mat:"concrete",ch:"A"},B:{top:0,mat:"concrete",ch:"B"},"~":{top:-.5,mat:"concrete",ch:"~"},c:{top:1,mat:"wood",ch:"c"},C:{top:2.6,mat:"metal",ch:"C"},o:{top:1.1,mat:"metal",ch:"o"},s:{top:.5,mat:"grate",ch:"s"},h:{top:1,mat:"grate",ch:"h"},w:{top:1.6,mat:"rail",ch:"w"},b:{top:-1.2,mat:"water",ch:"b"},L:{top:0,mat:"metal",ch:"L"},P:{top:2,mat:"metal",ch:"P"},g:{top:0,mat:"concrete",ch:"g"},H:{top:4.2,mat:"metal",ch:"H"}};function Yv(){const t=Array.from({length:104},()=>Array(80).fill("#")),n=(o,c,l,h,d)=>{for(let u=c;u<h;u++)for(let f=o;f<l;f++)f>=0&&u>=0&&f<80&&u<104&&(t[u][f]=d)};n(30,2,50,12,"."),n(14,4,66,10,"."),n(34,6,36,8,"c"),n(45,6,47,8,"c"),n(4,12,28,34,"."),n(10,16,22,28,"A"),n(14,10,18,12,"."),n(28,20,30,24,"."),n(6,34,10,36,"."),n(12,19,14,21,"P"),n(18,24,20,26,"P"),n(23,14,26,16,"C"),n(15,30,17,32,"c"),n(22,29,24,30,"o"),n(4,13,7,31,"h"),n(4,31,7,33,"s"),n(7,22,8,23,"s"),n(25,26,27,28,"c"),n(52,12,76,38,"."),n(56,18,70,30,"B"),n(60,10,64,12,"."),n(50,22,52,26,"."),n(66,38,72,40,"."),n(57,15,62,17,"C"),n(62,15,63,16,"L"),n(65,27,72,29,"C"),n(73,19,76,22,"C"),n(54,32,56,34,"c"),n(61,22,63,24,"c"),n(68,20,69,21,"o"),n(53,25,54,26,"o"),n(30,14,50,30,"."),n(36,12,44,14,"."),n(38,18,42,20,"C"),n(33,25,35,27,"c"),n(45,16,47,17,"o"),n(32,32,48,52,"."),n(38,30,42,32,"."),n(38,52,42,54,"."),n(33,44,38,51,"h"),n(38,47,39,50,"s"),n(40,40,47,41,"W"),n(43,40,44,41,"."),n(34,34,36,36,"c"),n(45,35,47,37,"o"),n(10,36,32,39,"."),n(30,40,32,43,"."),n(20,36,22,37,"c"),n(2,36,11,92,"."),n(11,40,27,84,"b"),n(11,40,12,84,"w"),n(11,40,27,41,"w"),n(11,83,27,84,"w"),n(26,40,27,84,"w"),n(4,52,6,54,"c"),n(7,66,9,68,"o"),n(3,76,5,78,"c"),n(66,40,72,88,"~"),n(48,45,66,49,"~"),n(57,45,58,46,"o"),n(38,54,42,88,"."),n(36,64,44,70,"."),n(36,66,38,68,"c"),n(2,88,78,94,"."),n(14,94,66,101,"."),n(22,90,24,92,"c"),n(56,90,58,92,"c"),n(66,88,72,89,"~");const i=[];for(let o=0;o<104;o++)for(let c=0;c<80;c++)i.push(Fa[t[o][c]]??Fa["#"]);const r=(o,c,l,h)=>Array.from({length:l},(d,u)=>({x:o+u*h+.5,z:c+.5})),a=o=>o.map(([c,l])=>({x:c,z:l}));return{id:"siel",name:"Siel",w:80,d:104,cells:i,aim:{x:40,z:84},lanes:{A:[a([[6,80],[6,50],[8,37]]),a([[40,78],[40,50],[34,40],[20,37],[8,36]]),a([[40,78],[40,50],[40,33],[34,22],[29,22]])],B:[a([[69,86],[69,52],[69,40]]),a([[40,78],[44,48],[57,47],[68,44],[69,39]]),a([[40,78],[40,50],[40,33],[46,24],[51,24]])]},siteSpots:{A:a([[12.5,22.5],[16.5,18.5],[19.5,26.5],[14.5,26.5]]),B:a([[60.5,20.5],[64.5,25.5],[67.5,21.5],[58.5,27.5]])},postplant:{A:[{x:24.5,z:31.5,look:{x:16,z:14}},{x:8.5,z:37.5,look:{x:14,z:22}},{x:21.5,z:29.5,look:{x:28,z:22}},{x:17.5,z:12.5,look:{x:15,z:22}}],B:[{x:69.5,z:41.5,look:{x:63,z:24}},{x:74.5,z:33.5,look:{x:60,z:14}},{x:54.5,z:30.5,look:{x:51,z:24}},{x:66.5,z:36.5,look:{x:62,z:11}}]},roam:a([[40.5,44.5],[6.5,60.5],[40.5,70.5],[20.5,37.5],[56.5,47.5]]),push:a([[40.5,33.5],[40.5,45.5]]),spawns:[[...r(34,4,5,3)],[...r(32,96,5,4)]],sites:[{id:"A",rect:{x0:10,z0:16,x1:22,z1:28},center:{x:16,z:22}},{id:"B",rect:{x0:56,z0:18,x1:70,z1:30},center:{x:63,z:24}}],zones:[{name:"Pumpenhalle (A)",en:"Pump hall (A)",rect:{x0:4,z0:12,x1:28,z1:34}},{name:"Trockendock (B)",en:"Dry dock (B)",rect:{x0:52,z0:12,x1:76,z1:40}},{name:"Schleusenplatz",en:"Lock square",rect:{x0:28,z0:12,x1:52,z1:30}},{name:"Schleusenhaus",en:"Lock house",rect:{x0:32,z0:30,x1:48,z1:54}},{name:"Pier",en:"Pier",rect:{x0:10,z0:36,x1:32,z1:44}},{name:"Kaimauer",en:"Quay wall",rect:{x0:0,z0:34,x1:11,z1:88}},{name:"Hafenbecken",en:"Harbour basin",rect:{x0:11,z0:40,x1:27,z1:84}},{name:"Unterführung",en:"Underpass",rect:{x0:48,z0:44,x1:66,z1:50}},{name:"Spülkanal",en:"Flush channel",rect:{x0:66,z0:40,x1:72,z1:88}},{name:"Gasse",en:"Alley",rect:{x0:34,z0:54,x1:46,z1:88}},{name:"Verbindungsgang",en:"Back corridor",rect:{x0:12,z0:3,x1:68,z1:12}},{name:"Brandungslager",en:"Raiders' yard",rect:{x0:0,z0:88,x1:80,z1:104}}],flood:[{x0:66,z0:40,x1:72,z1:89},{x0:48,z0:45,x1:66,z1:49}],floodTop:-.5+.45,nadeSpots:[{site:"A",from:{x:8,z:40},to:{x:8,z:32},kind:"nebel"},{site:"A",from:{x:31,z:38},to:{x:26,z:25},kind:"nebel"},{site:"A",from:{x:7,z:38},to:{x:12,z:26},kind:"blitz"},{site:"B",from:{x:69,z:44},to:{x:69,z:34},kind:"nebel"},{site:"B",from:{x:69,z:46},to:{x:64,z:30},kind:"blitz"},{site:"B",from:{x:40,z:31},to:{x:51,z:24},kind:"nebel"}],holds:[{site:"A",x:14.5,z:14.5,look:{x:8,z:34}},{site:"A",x:24.5,z:18.5,look:{x:29,z:22}},{site:"A",x:5.5,z:20.5,look:{x:8,z:34}},{site:"B",x:66.5,z:14.5,look:{x:69,z:39}},{site:"B",x:58.5,z:31.5,look:{x:51,z:24}},{site:"B",x:74.5,z:34.5,look:{x:69,z:39}},{site:"mid",x:40.5,z:15.5,look:{x:40,z:31}},{site:"mid",x:31.5,z:16.5,look:{x:40,z:31}}],ladders:[{x:62,z:15,top:2.6,face:-1}]}}function $v(){const t=Array.from({length:102},()=>Array(84).fill("#")),n=(o,c,l,h,d)=>{for(let u=c;u<h;u++)for(let f=o;f<l;f++)t[u][f]=d};n(30,3,54,12,"."),n(12,5,72,10,"."),n(34,8,36,10,"c"),n(48,8,50,10,"c"),n(4,12,30,38,"."),n(10,17,23,29,"A"),n(14,10,18,12,"."),n(30,23,33,26,"."),n(8,38,13,42,"."),n(15,21,17,23,"c"),n(25,14,28,16,"C"),n(5,31,7,33,"c"),n(24,30,26,31,"o"),n(26,27,28,29,"c"),n(4,14,7,26,"h"),n(4,26,7,28,"s"),n(18,33,22,35,"C"),n(54,12,80,38,"."),n(60,17,74,29,"B"),n(66,10,70,12,"."),n(51,23,54,26,"."),n(71,38,76,42,"."),n(64,14,69,16,"C"),n(77,20,80,24,"C"),n(63,21,65,23,"c"),n(69,25,71,27,"c"),n(57,31,59,32,"o"),n(63,32,68,34,"C"),n(75,14,77,16,"c"),n(33,14,51,34,"."),n(40,12,44,14,"."),n(39,34,45,42,"."),n(40,21,44,25,"C"),n(35,17,37,19,"c"),n(47,29,49,30,"o"),n(34,30,36,32,"c"),n(4,42,80,48,"."),n(13,48,34,50,"."),n(26,42,27,45,"W"),n(56,45,57,48,"W"),n(16,45,18,47,"c"),n(62,43,64,45,"c"),n(40,44,45,46,"C"),n(8,44,12,46,"C"),n(4,48,13,88,"."),n(13,50,34,76,"b"),n(13,50,14,76,"w"),n(13,50,34,51,"w"),n(13,75,34,76,"w"),n(33,50,34,76,"w"),n(6,56,8,58,"c"),n(10,68,12,70,"o"),n(4,74,6,76,"c");for(let o=53;o<73;o++){const c=Math.min(4,1+(o-53));n(23-c,o,23+c,o+1,"H")}n(40,48,45,88,"."),n(38,58,47,66,"."),n(38,60,40,62,"c"),n(50,54,68,72,"."),n(47,60,50,64,"."),n(68,60,71,64,"."),n(58,54,59,60,"W"),n(58,65,59,72,"W"),n(53,56,55,58,"c"),n(63,67,65,69,"c"),n(64,57,65,58,"o"),n(71,48,77,89,"~"),n(75,56,76,57,"o"),n(2,88,82,95,"."),n(71,88,77,89,"~"),n(16,95,68,100,"."),n(24,90,26,92,"c"),n(58,90,60,92,"c");const i=[];for(let o=0;o<102;o++)for(let c=0;c<84;c++)i.push(Fa[t[o][c]]??Fa["#"]);const r=(o,c,l,h)=>Array.from({length:l},(d,u)=>({x:o+u*h+.5,z:c+.5})),a=o=>o.map(([c,l])=>({x:c,z:l}));return{id:"werft",name:"Werft",w:84,d:102,cells:i,aim:{x:42,z:84},spawns:[r(36,5,5,3),r(34,96,5,4)],sites:[{id:"A",rect:{x0:10,z0:17,x1:23,z1:29},center:{x:16.5,z:23}},{id:"B",rect:{x0:60,z0:17,x1:74,z1:29},center:{x:67,z:23}}],zones:[{name:"Schiffbauhalle (A)",en:"Building hall (A)",rect:{x0:4,z0:12,x1:30,z1:42}},{name:"Kranhof (B)",en:"Crane yard (B)",rect:{x0:54,z0:12,x1:80,z1:42}},{name:"Helling",en:"Slipway",rect:{x0:30,z0:12,x1:54,z1:42}},{name:"Querstraße",en:"Cross street",rect:{x0:4,z0:42,x1:80,z1:50}},{name:"Dockkai",en:"Dock quay",rect:{x0:4,z0:50,x1:13,z1:88}},{name:"Trockendock",en:"Dry dock",rect:{x0:13,z0:50,x1:34,z1:76}},{name:"Kesselgasse",en:"Boiler alley",rect:{x0:38,z0:50,x1:47,z1:88}},{name:"Segelhaus",en:"Sail loft",rect:{x0:47,z0:54,x1:71,z1:72}},{name:"Flutrinne",en:"Flood channel",rect:{x0:71,z0:48,x1:77,z1:89}},{name:"Werftleitung",en:"Yard office",rect:{x0:12,z0:3,x1:72,z1:12}},{name:"Brandungslager",en:"Raiders' yard",rect:{x0:0,z0:88,x1:84,z1:102}}],flood:[{x0:71,z0:48,x1:77,z1:89}],floodTop:-.05,nadeSpots:[{site:"A",from:{x:10,z:42},to:{x:10,z:34},kind:"nebel"},{site:"A",from:{x:40,z:30},to:{x:30,z:24},kind:"nebel"},{site:"A",from:{x:10,z:43},to:{x:13,z:28},kind:"blitz"},{site:"B",from:{x:73,z:42},to:{x:73,z:34},kind:"nebel"},{site:"B",from:{x:73,z:43},to:{x:70,z:29},kind:"blitz"},{site:"B",from:{x:44,z:31},to:{x:53,z:24},kind:"nebel"}],holds:[{site:"A",x:12.5,z:14.5,look:{x:10,z:38}},{site:"A",x:27.5,z:30.5,look:{x:31,z:24.5}},{site:"A",x:5.5,z:20.5,look:{x:10,z:38}},{site:"B",x:69.5,z:32.5,look:{x:73,z:40}},{site:"B",x:58.5,z:15.5,look:{x:54,z:25}},{site:"B",x:78.5,z:33.5,look:{x:73,z:40}},{site:"mid",x:46.5,z:15.5,look:{x:42,z:35}},{site:"mid",x:34.5,z:15.5,look:{x:41,z:35}}],ladders:[{x:66,z:16,top:2.6,face:1}],lanes:{A:[a([[8,86],[8,52],[10,40]]),a([[42,84],[42,51],[24,47],[10,41]]),a([[42,84],[42,50],[42,36],[37,27],[31,24]])],B:[a([[73,88],[73,52],[73,40]]),a([[42,84],[45,62],[58,62],[69,62],[73,46],[73,40]]),a([[42,84],[42,50],[42,36],[47,27],[52,24]])]},siteSpots:{A:a([[12.5,22.5],[16.5,18.5],[20.5,26.5],[13.5,26.5]]),B:a([[61.5,20.5],[66.5,25.5],[71.5,21.5],[62.5,27.5]])},postplant:{A:[{x:24.5,z:33.5,look:{x:16,z:13}},{x:10.5,z:39.5,look:{x:13,z:22}},{x:21.5,z:31.5,look:{x:31,z:24}},{x:6.5,z:30.5,look:{x:16,z:13}}],B:[{x:73.5,z:40.5,look:{x:67,z:24}},{x:78.5,z:33.5,look:{x:67,z:13}},{x:56.5,z:33.5,look:{x:53,z:24}},{x:70.5,z:35.5,look:{x:68,z:12}}]},roam:a([[36.5,45.5],[8.5,62.5],[42.5,70.5],[22.5,48.5],[62.5,63.5],[73.5,60.5]]),push:a([[42.5,36.5],[42.5,46.5]])}}const ka={siel:Yv,werft:$v};class Nl{constructor(e){P(this,"m");P(this,"w");P(this,"d");P(this,"flood",-9);P(this,"smoke");P(this,"fire");this.m=e,this.w=e.w,this.d=e.d,this.smoke=new Uint16Array(e.w*e.d),this.fire=new Float32Array(e.w*e.d)}cell(e,t){const n=Math.floor(e),i=Math.floor(t);return n<0||i<0||n>=this.w||i>=this.d?Gh:this.m.cells[i*this.w+n]}top(e,t){return this.cell(e,t).top}inFlood(e,t){return this.flood>-8&&this.m.flood.some(n=>e>=n.x0&&e<n.x1&&t>=n.z0&&t<n.z1)}waterAt(e,t){return this.inFlood(e,t)?this.flood:-9}zoneName(e,t,n=!1){const i=this.m.zones.find(r=>e>=r.rect.x0&&e<r.rect.x1&&t>=r.rect.z0&&t<r.rect.z1);return i?n?i.en:i.name:""}site(e,t){var n;return((n=this.m.sites.find(i=>e>=i.rect.x0&&e<i.rect.x1&&t>=i.rect.z0&&t<i.rect.z1))==null?void 0:n.id)??null}groundUnder(e,t,n,i=1/0){let r=-1/0;for(const[a,o]of Hh){const c=this.top(e+a*n,t+o*n);c<=i&&c>r&&(r=c)}return r}blocked(e,t,n,i,r){for(const[a,o]of Hh){const c=this.top(e+a*i,t+o*i);if(c>n+.001&&c<n+r+10&&c>n)return!0}return!1}smokeAt(e,t,n){const i=Math.floor(e),r=Math.floor(n);return i<0||r<0||i>=this.w||r>=this.d?!1:this.smoke[r*this.w+i]>0&&t<this.top(e,n)+3.4}trace(e,t,n,i,r,a,o,c={}){let l=Math.floor(e),h=Math.floor(n);const d=i>0?1:-1,u=a>0?1:-1,f=i!==0?Math.abs(1/i):1/0,p=a!==0?Math.abs(1/a):1/0;let x=i!==0?(i>0?l+1-e:e-l)*f:1/0,m=a!==0?(a>0?h+1-n:n-h)*p:1/0,g=0,M=0,w=[0,1,0];for(;g<o&&M++<400;){const _=Math.min(x,m,o),y=l<0||h<0||l>=this.w||h>=this.d?Gh:this.m.cells[h*this.w+l],b=t+r*g,v=t+r*_;if(Math.min(b,v)<y.top&&y.mat!=="rail"){let S=g;return b>=y.top&&r<0&&(S=(y.top-t)/r,w=[0,1,0]),{dist:Math.max(0,S),mat:y.mat,cell:h*this.w+l,normal:w,top:y.top}}if(c.smoke&&this.smoke[h*this.w+l]>0&&Math.min(b,v)<y.top+3.4)return{dist:g,mat:"smoke",cell:h*this.w+l,normal:w,top:y.top};if(x<m?(g=x,x+=f,l+=d,w=[-d,0,0]):(g=m,m+=p,h+=u,w=[0,0,-u]),g>=o)break}return{dist:o,mat:null,cell:-1,normal:w,top:0}}los(e,t,n,i,r,a,o=!0){const c=i-e,l=r-t,h=a-n,d=Math.hypot(c,l,h);return d<1e-4?!0:this.trace(e,t,n,c/d,l/d,h/d,d,{smoke:o}).dist>=d-.05}fillSmoke(e,t,n,i){var d;const r=Math.floor(t)*this.w+Math.floor(e),a=Math.round(Math.PI*n*n),o=[],c=new Set([r]),l=[r],h=((d=this.m.cells[r])==null?void 0:d.top)??0;for(;l.length&&o.length<a;){const u=l.shift();o.push(u),this.smoke[u]=i;const f=u%this.w,p=u/this.w|0;for(const[x,m]of Kv){const g=f+x,M=p+m;if(g<0||M<0||g>=this.w||M>=this.d)continue;const w=M*this.w+g;c.has(w)||(c.add(w),this.m.cells[w].top>h+2.2)||Math.hypot(g-e,M-t)>n*1.6||l.push(w)}}return o}clearSmoke(e,t){for(const n of e)this.smoke[n]===t&&(this.smoke[n]=0)}walkable(e,t){const n=this.m.cells[t*this.w+e];return!!n&&n.top<1.2&&n.mat!=="rail"&&n.top>-1}}const Gh={top:50,mat:"concrete",ch:"#"},Hh=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]],Kv=[[1,0],[-1,0],[0,1],[0,-1]];function Md(s,e,t,n,i,r=12e3){const a=s.w,o=Math.floor(t)*a+Math.floor(e);let c=Math.floor(i)*a+Math.floor(n);if(!s.walkable(c%a,c/a|0)){let p=-1,x=1e9;for(let m=1;m<4&&p<0;m++)for(let g=-m;g<=m;g++)for(let M=-m;M<=m;M++){const w=Math.floor(n)+M,_=Math.floor(i)+g;if(w>=0&&_>=0&&w<a&&_<s.d&&s.walkable(w,_)){const y=M*M+g*g;y<x&&(x=y,p=_*a+w)}}if(p<0)return null;c=p}const l=new Map([[o,0]]),h=new Map,d=new Jv,u=p=>{const x=Math.abs(p%a-c%a),m=Math.abs((p/a|0)-(c/a|0));return Math.max(x,m)+.414*Math.min(x,m)};d.push(o,u(o));let f=0;for(;d.size&&f++<r;){const p=d.pop();if(p===c){const w=[];let _=p;for(;_!==o;)w.push({x:_%a+.5,z:(_/a|0)+.5}),_=h.get(_);return w.reverse()}const x=p%a,m=p/a|0,g=s.m.cells[p].top,M=l.get(p);for(const[w,_]of yd){const y=x+w,b=m+_;if(y<1||b<1||y>=a-1||b>=s.d-1||!s.walkable(y,b)||w&&_&&(!s.walkable(x+w,m)||!s.walkable(x,m+_)))continue;const v=b*a+y,S=s.m.cells[v].top;if(Math.abs(S-g)>.55)continue;const I=Zv(s,y,b)?.6:0,C=M+(w&&_?1.414:1)+I+(s.fire[v]>0?30:0);C<(l.get(v)??1/0)&&(l.set(v,C),h.set(v,p),d.push(v,C+u(v)))}}return null}const yd=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],Zv=(s,e,t)=>{for(const[n,i]of yd){const r=s.m.cells[(t+i)*s.w+e+n];if(r&&r.top>1.2)return!0}return!1};class Jv{constructor(){P(this,"k",[]);P(this,"p",[])}get size(){return this.k.length}push(e,t){this.k.push(e),this.p.push(t);let n=this.k.length-1;for(;n>0;){const i=n-1>>1;if(this.p[i]<=this.p[n])break;this.swap(n,i),n=i}}pop(){const e=this.k[0],t=this.k.pop(),n=this.p.pop();if(this.k.length){this.k[0]=t,this.p[0]=n;let i=0;for(;;){const r=2*i+1,a=r+1;let o=i;if(r<this.k.length&&this.p[r]<this.p[o]&&(o=r),a<this.k.length&&this.p[a]<this.p[o]&&(o=a),o===i)break;this.swap(i,o),i=o}}return e}swap(e,t){[this.k[e],this.k[t]]=[this.k[t],this.k[e]],[this.p[e],this.p[t]]=[this.p[t],this.p[e]]}}const _r=()=>({fwd:0,right:0,yaw:0,pitch:0,jump:!1,crouch:!1,walk:!1,fire:!1,alt:!1,reload:!1,use:!1,drop:!1,inspect:!1,slot:0,nade:null});class aa{constructor(e,t,n,i){P(this,"id");P(this,"name");P(this,"squad");P(this,"bot");P(this,"dummy",!1);P(this,"alive",!1);P(this,"hp",100);P(this,"armor",0);P(this,"helmet",!1);P(this,"kit",!1);P(this,"money",sn.start);P(this,"x",0);P(this,"y",0);P(this,"z",0);P(this,"vx",0);P(this,"vy",0);P(this,"vz",0);P(this,"px",0);P(this,"py",0);P(this,"pz",0);P(this,"yaw",0);P(this,"pitch",0);P(this,"crouch",0);P(this,"onGround",!0);P(this,"airTop",0);P(this,"ladder",!1);P(this,"primary",null);P(this,"secondary",null);P(this,"nades",[]);P(this,"resonator",!1);P(this,"slot",2);P(this,"nade",null);P(this,"drawEnd",0);P(this,"reloadEnd",0);P(this,"reloadAdd",0);P(this,"reloading",!1);P(this,"nextFire",0);P(this,"lastFire",-9);P(this,"triggerHeld",!1);P(this,"altHeld",!1);P(this,"shots",0);P(this,"punchP",0);P(this,"punchY",0);P(this,"spreadFire",0);P(this,"inspectEnd",0);P(this,"knifeSwing",0);P(this,"tagEnd",0);P(this,"flashEnd",0);P(this,"flashStart",0);P(this,"flashPower",0);P(this,"stepDist",0);P(this,"deadAt",0);P(this,"spawnProt",0);P(this,"planting",0);P(this,"defusing",0);P(this,"useHeld",!1);P(this,"lastHurtBy",-1);P(this,"hurtBy",new Map);P(this,"stats",{kills:0,deaths:0,assists:0,damage:0,mvp:0,hs:0,plants:0,defuses:0});P(this,"roundKills",0);P(this,"roundDamage",0);P(this,"bought",[]);P(this,"input",_r());P(this,"prevInput",_r());P(this,"skins",{});this.id=e,this.name=t,this.squad=n,this.bot=i}gun(){return this.slot===1?this.primary:this.slot===2?this.secondary:this.slot===3?Qv:null}get eye(){return this.y+yt.eye-(yt.eye-yt.eyeCrouch)*this.crouch}get height(){return yt.height-(yt.height-yt.heightCrouch)*this.crouch}speed(){return Math.hypot(this.vx,this.vz)}maxSpeed(){const e=this.gun();return e?Le[e.id].moveSpeed:6}}const Qv={id:"messer",ammo:0,reserve:0,skin:0},Lo=Math.PI/180,oa=(s,e,t)=>s<e?e:s>t?t:s;function e1(s){let e=s>>>0||1;return()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}const Vh=["Hauke","Wiebke","Momme","Tjark","Imke","Ocko","Swantje","Fenna","Jelto","Ubbo","Gesche","Lüder","Tamme","Rieke","Eilert"];class t1{constructor(e={}){P(this,"world");P(this,"cfg");P(this,"r");P(this,"players",[]);P(this,"time",0);P(this,"tick",0);P(this,"phase","warmup");P(this,"phaseEnd",0);P(this,"round",0);P(this,"score",[0,0]);P(this,"swapped",!1);P(this,"loss",[0,0]);P(this,"overtime",0);P(this,"otRound",0);P(this,"needed",Fn.long);P(this,"res",{state:"none",carrier:-1,x:0,y:0,z:0,site:null,fuseEnd:0,beep:0,plantedBy:-1});P(this,"nades",[]);P(this,"clouds",[]);P(this,"drops",[]);P(this,"events",[]);P(this,"sounds",[]);P(this,"smokeHoles",new Map);P(this,"history",[]);P(this,"lastRound",null);P(this,"nextId",1);P(this,"floodLevel",-9);P(this,"dmLimit",30);P(this,"planTag",0);P(this,"roundStart",0);P(this,"decoys",[]);this.cfg={mode:"match",map:"siel",level:"normal",seed:Math.random()*1e9|0,humanSide:0,humans:1,bots:!0,friendlyFire:!1,infiniteAmmo:!1,...e},this.r=e1(this.cfg.seed),this.cfg.mode==="train"&&(this.cfg.map="siel"),this.world=new Nl(ka[this.cfg.map]()),this.cfg.mode==="short"&&(this.needed=Fn.short),this.setup()}get half(){return this.cfg.mode==="short"?Fn.halfShort:Fn.halfLong}side(e){return e.squad^(this.swapped?1:0)}enemies(e,t){return e!==t&&(this.cfg.mode==="dm"||e.squad!==t.squad)}human(){return this.players.find(e=>!e.bot&&!e.dummy)??null}emit(e){this.events.push(e)}sound(e,t,n,i,r){this.sounds.push({x:t,z:n,r:i,kind:r,t:this.time,side:e?this.side(e):0,id:e?e.id:-1})}radio(e,t,n){this.emit({t:"radio",id:e.id,text:t,en:n})}setup(){const e=this.cfg.humanSide===0?0:1;let t=0;const n=[...Vh].sort(()=>this.r()-.5);if(this.cfg.mode==="train"){const i=new aa(this.nextId++,"Du",0,!1);this.players.push(i);const r=[[40,72],[43,60],[37,58],[40,46],[44,34],[36,34],[9,70],[5,50],[19,37],[40,24]];for(const[a,o]of r){const c=new aa(this.nextId++,`Ziel ${++t}`,1,!1);c.dummy=!0,c.x=a+.5,c.z=o+.5,this.players.push(c)}this.cfg.infiniteAmmo=!0}else{const r=Math.min(this.cfg.humans,10);for(let a=0;a<10;a++){const o=this.cfg.mode==="dm"?a%2:a<5?e:1-e,c=a<r;this.players.push(new aa(this.nextId++,c?"Du":n[t++%n.length],o,!c))}}if(this.cfg.mode==="dm"){for(const i of this.players)i.money=16e3;this.startDm()}else this.cfg.mode==="train"?this.startTrain():this.startRound()}startRound(){this.round++,this.phase="buy",this.phaseEnd=this.time+qt.buy,this.roundStart=this.time,this.nades=[];for(const n of this.clouds)this.world.clearSmoke(n.cells,n.id);this.clouds=[],this.world.fire.fill(0),this.drops=[],this.smokeHoles.clear(),this.floodLevel=-9,this.world.flood=-9,this.planTag++,this.res={state:"none",carrier:-1,x:0,y:0,z:0,site:null,fuseEnd:0,beep:0,plantedBy:-1};const e=[0,0];for(const n of this.players){const i=this.side(n),r=this.world.m.spawns[i][e[i]++%5];n.alive||(n.primary=null,n.armor=0,n.helmet=!1,n.kit=!1,n.nades=[]),(!n.secondary||Le[n.secondary.id].team!==void 0&&Le[n.secondary.id].team!==i)&&(n.secondary=this.newGun(ra[i],n)),i===0&&!n.alive&&(n.kit=!1),n.resonator=!1,n.alive=!0,n.hp=100,n.x=n.px=r.x,n.z=n.pz=r.z,n.y=n.py=this.world.top(r.x,r.z),n.vx=n.vy=n.vz=0,n.yaw=i===0?Math.PI+(r.x-this.world.w/2)*-.03:Math.atan2(r.x-this.world.m.aim.x,r.z-this.world.m.aim.z),n.pitch=0,n.input.yaw=n.yaw,n.input.pitch=0,n.crouch=0,n.slot=n.primary?1:2,n.reloading=!1,n.planting=n.defusing=0,n.flashEnd=0,n.hurtBy.clear(),n.roundKills=0,n.roundDamage=0,n.bought=[],n.shots=0,n.punchP=n.punchY=0,i!==0&&(n.kit=!1)}const t=this.players.filter(n=>this.side(n)===1);if(t.length){const n=t[Math.floor(this.r()*t.length)];n.resonator=!0,this.res.state="carried",this.res.carrier=n.id}this.emit({t:"phase",phase:"buy"})}startDm(){this.phase="live",this.phaseEnd=this.time+600,this.round=1;for(const e of this.players)this.respawnDm(e);this.emit({t:"phase",phase:"live"})}startTrain(){this.phase="live",this.phaseEnd=1/0,this.round=1;for(const e of this.players)e.alive=!0,e.hp=100,e.px=e.x,e.pz=e.z,e.dummy?(e.yaw=Math.PI*0,e.armor=e.id%2?100:0,e.helmet=e.id%3===0):(e.x=e.px=40.5,e.z=e.pz=92.5,e.money=16e3,e.secondary=this.newGun("moewe",e),e.primary=this.newGun("lotse",e),e.slot=1,e.nades=["nebel","blitz","spreng","brand"],e.armor=100,e.helmet=!0),e.y=e.py=this.world.top(e.x,e.z)}openYaw(e,t){let n=0,i=-1;const r=this.r()*Math.PI,a=this.world.top(e,t)+1.6;for(let o=0;o<16;o++){const c=r+o*Math.PI/8;let l=1;for(;l<30&&this.world.los(e,a,t,e-Math.sin(c)*l,a,t-Math.cos(c)*l,!1);)l++;l>i&&(i=l,n=c)}return n}respawnDm(e){const t=[...this.world.m.spawns[0],...this.world.m.spawns[1],...this.world.m.holds.map(r=>({x:r.x,z:r.z})),...this.world.m.roam];let n=t[0],i=-1;for(let r=0;r<6;r++){const a=t[Math.floor(this.r()*t.length)];let o=1e9;for(const c of this.players)c!==e&&c.alive&&(o=Math.min(o,Math.hypot(c.x-a.x,c.z-a.z)));o>i&&(i=o,n=a)}if(e.alive=!0,e.hp=100,e.armor=100,e.helmet=!0,e.x=e.px=n.x,e.z=e.pz=n.z,e.y=e.py=this.world.top(n.x,n.z),e.vx=e.vy=e.vz=0,e.spawnProt=this.time+1.5,e.yaw=this.openYaw(n.x,n.z),e.input.yaw=e.yaw,e.secondary||(e.secondary=this.newGun(e.squad?"krabbe":"moewe",e)),e.primary)e.primary.ammo=Le[e.primary.id].mag,e.primary.reserve=Le[e.primary.id].reserve;else{const r=e.bot?["lotse","brecher","stint","dorn","kescher","lotse","brecher"]:["lotse"];e.primary=this.newGun(r[Math.floor(this.r()*r.length)],e)}e.secondary.ammo=Le[e.secondary.id].mag,e.slot=1,e.reloading=!1,e.flashEnd=0}newGun(e,t){const n=Le[e];return{id:e,ammo:n.mag,reserve:n.reserve,skin:(t==null?void 0:t.skins[e])??0}}endRound(e,t){var d;if(this.phase==="end"||this.phase==="over")return;const n=((d=this.players.find(u=>this.side(u)===e))==null?void 0:d.squad)??e,i=1-n;this.score[n]++,this.history.push({winner:n,reason:t,side:e}),this.loss[n]=0,this.loss[i]=Math.min(this.loss[i]+1,5);const r=t==="boom"||t==="defuse"?sn.winObjective:sn.win,a=Math.min(sn.lossBase+sn.lossStep*(this.loss[i]-1),sn.lossMax);for(const u of this.players){if(u.squad===n)u.money+=r;else{if(t==="time"&&this.side(u)===1&&u.alive)continue;u.money+=a+(this.side(u)===1&&this.res.plantedBy>=0?sn.plantLossBonus:0)}u.money=Math.min(u.money,sn.max)}const o=this.players.filter(u=>u.squad===n);let c=o.find(u=>t==="boom"&&u.id===this.res.plantedBy||t==="defuse"&&u.defusing<0)??null;c||(c=o.sort((u,f)=>f.roundKills-u.roundKills||f.roundDamage-u.roundDamage)[0]??null),c&&c.stats.mvp++,this.phase="end",this.phaseEnd=this.time+qt.end;const l={t:"round",winner:n,side:e,reason:t,mvp:(c==null?void 0:c.id)??-1};this.lastRound=l,this.emit(l);const h={elim:["Alle ausgeschaltet.","All down."],time:["Zeit abgelaufen – die Deichwacht hält.","Time's up – the wardens hold."],boom:["Resonator ausgelöst!","Resonator triggered!"],defuse:["Resonator abgeschaltet!","Resonator shut down!"]}[t];c&&this.radio(c,h[0],h[1])}nextRound(){const e=this.score[0],t=this.score[1],n=e+t;if(e>=this.needed||t>=this.needed){this.phase="over",this.emit({t:"matchEnd"}),this.emit({t:"phase",phase:"over"});return}const i=this.half*2,r=this.cfg.mode==="short"?Fn.short:Fn.long;let a=!1;if(this.overtime===0&&n===this.half)this.swapped=!this.swapped,a=!0,this.emit({t:"half"});else if(this.overtime===0&&n===i&&e===r-1&&t===r-1)this.overtime=1,this.otRound=0,this.needed=r-1+Fn.overtimeRounds/2+1,this.swapped=!this.swapped,a=!0,this.emit({t:"overtime"});else if(this.overtime>0){if(this.otRound++,this.otRound===Fn.overtimeRounds/2){this.swapped=!this.swapped,this.emit({t:"half"});for(const o of this.players)this.strip(o,!0)}this.otRound===Fn.overtimeRounds&&(this.overtime++,this.otRound=0,this.needed+=Fn.overtimeRounds/2,a=!0,this.emit({t:"overtime"}))}if(a)for(const o of this.players)this.strip(o,!1),o.money=this.overtime?Fn.overtimeMoney:sn.start,this.loss=[0,0];this.startRound()}strip(e,t){e.primary=null,e.secondary=null,e.nades=[],e.armor=0,e.helmet=!1,e.kit=!1,e.alive=!1,t||(e.money=sn.start)}addBot(e){if(this.cfg.mode==="train"||this.players.filter(r=>!r.dummy).length>=16)return null;const t=new Set(this.players.map(r=>r.name)),n=Vh.find(r=>!t.has(r))??`Bot ${this.nextId}`,i=new aa(this.nextId++,n,e,!0);return i.money=this.cfg.mode==="dm"?16e3:sn.start,i.alive=!1,this.players.push(i),this.cfg.mode==="dm"&&this.respawnDm(i),i}kickBot(){const e=this.players.map(n=>n.bot).lastIndexOf(!0);if(e<0)return null;const[t]=this.players.splice(e,1);return this.res.carrier===t.id&&(this.res.carrier=-1),t}restartRound(){if(this.cfg.mode==="dm"||this.cfg.mode==="train"){for(const e of this.players)e.dummy||this.respawnDm(e);return}this.round--;for(const e of this.players)e.alive=!0;this.startRound()}canBuy(e){return(this.cfg.mode==="dm"||this.cfg.mode==="train"||this.phase==="buy")&&e.alive}price(e){return e in Le?Le[e].price:e in Pt?Pt[e].price:lr[e]}buyable(e,t){if(!this.canBuy(e))return"Kaufphase vorbei";const n=this.side(e),i=this.cfg.mode==="dm"||this.cfg.mode==="train";if(t in Le){const r=Le[t];if(r.team!==void 0&&r.team!==n&&!i)return"Andere Fraktion";if(r.slot==="knife")return"Immer dabei"}if(t==="kit"&&n!==0)return"Nur Deichwacht";if(t==="vest"&&e.armor>=100||t==="vestHelmet"&&e.armor>=100&&e.helmet||t==="kit"&&e.kit)return"Schon vorhanden";if(t in Pt){if(e.nades.length>=Pl)return"Maximal 4 Bojen";const r=t==="blitz"?2:1;if(e.nades.filter(a=>a===t).length>=r)return"Schon vorhanden"}return!i&&e.money<this.price(t)?"Zu wenig Geld":null}buy(e,t,n=-1){if(this.buyable(e,t))return!1;const i=this.cfg.mode==="dm"||this.cfg.mode==="train";let r=this.price(t);t==="vestHelmet"&&e.armor>=100&&(r=lr.vestHelmet-lr.vest);const a=n>=0?this.players.find(o=>o.id===n&&o.alive&&o.squad===e.squad)??e:e;if(i||(e.money-=r),t in Le){const o=Le[t],c=this.newGun(t,a);o.slot==="primary"?(a.primary&&this.dropGun(a,a.primary),a.primary=c,a===e&&(a.slot=1)):(a.secondary&&this.dropGun(a,a.secondary),a.secondary=c,a===e&&!a.primary&&(a.slot=2))}else t in Pt?e.nades.push(t):t==="vest"?e.armor=100:t==="vestHelmet"?(e.armor=100,e.helmet=!0):t==="kit"&&(e.kit=!0);return i||e.bought.push({item:t,price:r,forId:a.id}),this.emit({t:"buy",id:e.id,item:t}),!0}sell(e,t){var a,o;if(this.phase!=="buy")return!1;const n=e.bought.findIndex(c=>c.item===t);if(n<0)return!1;const i=e.bought[n],r=this.players.find(c=>c.id===i.forId)??e;if(t in Le)if(Le[t].slot==="primary"){if(((a=r.primary)==null?void 0:a.id)!==t)return!1;r.primary=null,r.slot===1&&(r.slot=2)}else{if(((o=r.secondary)==null?void 0:o.id)!==t)return!1;r.secondary=this.newGun(ra[this.side(r)],r)}else if(t in Pt){const c=e.nades.indexOf(t);if(c<0)return!1;e.nades.splice(c,1)}else t==="vest"?e.armor=0:t==="vestHelmet"?(e.armor=0,e.helmet=!1):t==="kit"&&(e.kit=!1);return e.money+=i.price,e.bought.splice(n,1),!0}step(){const e=qt.tick;this.time+=e,this.tick++,this.sounds=this.sounds.filter(t=>this.time-t.t<3);for(const[t,n]of this.smokeHoles)n<=this.time&&this.smokeHoles.delete(t);if(this.phase==="buy"&&this.time>=this.phaseEnd){this.phase="live",this.phaseEnd=this.time+qt.round,this.emit({t:"phase",phase:"live"});for(const t of this.players)t.bot&&this.side(t)===1&&t.resonator&&this.radio(t,"Ich habe den Resonator.","I've got the resonator.")}else this.phase==="end"&&this.time>=this.phaseEnd?this.nextRound():this.phase==="live"&&this.time>=this.phaseEnd?this.cfg.mode==="dm"?(this.phase="over",this.emit({t:"matchEnd"})):this.endRound(0,"time"):this.phase==="planted"&&this.time>=this.res.fuseEnd&&this.detonate();this.updateFlood(e);for(const t of this.players)t.px=t.x,t.py=t.y,t.pz=t.z;for(const t of this.players)t.alive?this.updatePlayer(t,e):this.cfg.mode==="dm"&&this.phase==="live"&&this.time-t.deadAt>qt.dmRespawn?this.respawnDm(t):this.cfg.mode==="train"&&t.dummy&&this.time-t.deadAt>1.5&&(t.alive=!0,t.hp=100,t.armor=t.id%2?100:0);this.separate(),this.updateNades(e),this.updateClouds(),this.updateDrops(e),this.updateResonator(),(this.phase==="live"||this.phase==="planted")&&this.checkElimination(),this.cfg.mode==="dm"&&this.phase==="live"&&this.players.some(t=>t.stats.kills>=this.dmLimit)&&(this.phase="over",this.emit({t:"matchEnd"}));for(const t of this.players)t.prevInput={...t.input}}updateFlood(e){if(this.cfg.mode==="train")return;const t=this.phase==="live"?this.phaseEnd-this.time:this.phase==="planted"?0:1/0,n=this.cfg.mode==="dm"?this.time%180>135:t<=qt.flood,i=this.world.m.floodTop,r=i-.45-.05;n?this.floodLevel=this.floodLevel<r?r:Math.min(i,this.floodLevel+e*.45/15):this.cfg.mode==="dm"&&(this.floodLevel=this.floodLevel<r?-9:this.floodLevel-e*.05),this.world.flood=this.floodLevel}frozen(){return this.phase==="buy"||this.phase==="over"||this.phase==="warmup"}updatePlayer(e,t){const n=e.input,i=this.world;if(e.yaw=n.yaw,e.pitch=oa(n.pitch,-1.5,1.5),e.dummy)return e.input.fwd=0,this.physics(e,t,0,0,!1);const r=this.frozen()||e.planting>0||e.defusing>0,a=n.crouch?1:0;e.crouch+=oa(a-e.crouch,-t/yt.crouchTime,t/yt.crouchTime),!n.crouch&&e.crouch>0&&i.top(e.x,e.z)>e.y+yt.height&&(e.crouch=1);let o=0,c=0;if(!r){const u=Math.sin(e.yaw),f=Math.cos(e.yaw);o=-u*n.fwd+f*n.right,c=-f*n.fwd-u*n.right;const p=Math.hypot(o,c);p>1&&(o/=p,c/=p)}let l=e.maxSpeed();e.slot===1&&e.primary&&Le[e.primary.id].scope&&n.alt&&(l*=.55),n.walk&&(l*=yt.walkShare),e.crouch>.5&&(l*=yt.crouchShare/(n.walk?yt.walkShare:1)),this.time<e.tagEnd&&(l*=1-yt.tagSlow),i.waterAt(e.x,e.z)>e.y+.15&&(l*=yt.waterSlow),this.physics(e,t,o*l,c*l,!r&&n.jump&&!e.prevInput.jump);const h=e.speed();if(e.onGround&&h>.5){e.stepDist+=h*t;const u=(n.walk||e.crouch>.5)&&i.waterAt(e.x,e.z)<=e.y+.1;if(e.stepDist>(u?1.2:1.65)&&(e.stepDist=0,!u)){const f=i.waterAt(e.x,e.z)>e.y+.05,p=f?"water":i.cell(e.x,e.z).mat;this.emit({t:"step",id:e.id,x:e.x,y:e.y,z:e.z,mat:p}),this.sound(e,e.x,e.z,f?yt.stepHear*1.3:yt.stepHear,"step")}}if(!e.alive)return;const d=Math.floor(e.z)*i.w+Math.floor(e.x);if(i.fire[d]>this.time&&e.y<i.top(e.x,e.z)+.6&&this.tick%8===0){const u=this.clouds.find(f=>f.kind==="brand"&&f.cells.includes(d));if(this.damage(e,u?this.byId(u.owner):null,5,"legs","brand",!1,e.x,e.y+.2,e.z),!e.alive)return}if(this.frozen()){this.switchSlot(e);return}this.useAction(e),!(e.planting>0||e.defusing>0)&&(this.switchSlot(e),this.weaponLogic(e,t),n.drop&&!e.prevInput.drop&&this.dropCurrent(e),n.inspect&&!e.prevInput.inspect&&e.drawEnd<this.time&&!e.reloading&&(e.inspectEnd=this.time+2.4,this.emit({t:"inspect",id:e.id})))}physics(e,t,n,i,r){const a=this.world,o=yt.radius,c=a.m.ladders.find(h=>Math.abs(e.x-(h.x+.5))<.9&&Math.abs(e.z-(h.z+.5))<.9);if(e.ladder=!!c&&e.y<c.top+.05&&(e.input.fwd>.1||!e.onGround&&e.y>.1),e.ladder&&c){if(e.vy=e.input.fwd>.1?2.6:e.input.fwd<-.1?-2.6:0,e.vx=n*.3,e.vz=i*.3,e.y=oa(e.y+e.vy*t,a.top(e.x,e.z),c.top+.06),e.y>=c.top+.05){const h=Math.sin(e.yaw),d=Math.cos(e.yaw);this.tryMove(e,-h*.9,-d*.9,!0)}e.onGround=e.y<=a.top(e.x,e.z)+.01,e.airTop=e.y;return}if(e.onGround){const h=52*t,d=n-e.vx,u=i-e.vz,f=Math.hypot(d,u);f<=h?(e.vx=n,e.vz=i):(e.vx+=d/f*h,e.vz+=u/f*h),r&&(e.vy=yt.jumpVel,e.onGround=!1,e.airTop=e.y,this.emit({t:"jump",id:e.id}),e.input.walk||this.sound(e,e.x,e.z,12,"step"))}else{const h=Math.hypot(e.vx,e.vz),d=Math.max(h,Math.hypot(n,i)*yt.airMax);e.vx+=n*yt.airAccel*t*.18,e.vz+=i*yt.airAccel*t*.18;const u=Math.hypot(e.vx,e.vz);u>d&&u>0&&(e.vx*=d/u,e.vz*=d/u),e.vy-=yt.gravity*t}this.tryMove(e,e.vx*t,0,!1),this.tryMove(e,0,e.vz*t,!1);const l=a.groundUnder(e.x,e.z,o*.7,e.y+.05+(e.onGround?yt.step:0));if(e.onGround&&(l<e.y-.06?(e.onGround=!1,e.vy=0,e.airTop=e.y):e.y=l),!e.onGround){e.y+=e.vy*t,e.airTop=Math.max(e.airTop,e.y);const h=a.groundUnder(e.x,e.z,o*.7,e.y+.2);if(e.y<=h&&e.vy<=0){const d=e.airTop-h;e.y=h,e.vy=0,e.onGround=!0,this.emit({t:"land",id:e.id,hard:d}),d>1.2&&this.sound(e,e.x,e.z,16,"land"),d>yt.fallSafe&&this.damage(e,null,(d-yt.fallSafe)*yt.fallDmgPerM*2.2,"legs","fall",!1,e.x,e.y,e.z)}}}tryMove(e,t,n,i){if(!t&&!n)return;const r=e.x+t,a=e.z+n,o=this.footTop(r,a),c=e.onGround?yt.step:e.crouch>.5?.55:.12;o<=e.y+c||i?(e.x=r,e.z=a,o>e.y&&(e.onGround||e.vy<=.5)&&(e.y=o,e.onGround||(e.onGround=!0,e.vy=0))):(t&&(e.vx=0),n&&(e.vz=0))}separate(){const e=this.players.filter(t=>t.alive);for(let t=0;t<e.length;t++)for(let n=t+1;n<e.length;n++){const i=e[t],r=e[n],a=r.x-i.x,o=r.z-i.z,c=Math.hypot(a,o),l=yt.radius*2;if(c<l&&Math.abs(i.y-r.y)<1.6){const h=(l-c)/2+.001,d=c>1e-4?a/c:1,u=c>1e-4?o/c:0;this.nudge(i,-d*h,-u*h),this.nudge(r,d*h,u*h)}}}footTop(e,t){let n=-1/0;for(const[i,r]of n1)n=Math.max(n,this.world.top(e+i*yt.radius,t+r*yt.radius));return n}nudge(e,t,n){if(e.dummy)return;const i=e.y+yt.step;this.footTop(e.x+t,e.z)<=i&&(e.x+=t),this.footTop(e.x,e.z+n)<=i&&(e.z+=n)}switchSlot(e){const t=e.input;let n=t.slot;if(n===4&&t.nade&&e.nades.includes(t.nade)&&(e.slot!==4||e.nade!==t.nade)){e.nade=t.nade,this.setSlot(e,4);return}!n||n===e.slot||n===1&&!e.primary||n===2&&!e.secondary||n===4&&!e.nades.length||n===5&&!e.resonator||(n===4&&(e.nade=e.nades[0]),this.setSlot(e,n))}setSlot(e,t){e.slot=t,e.reloading=!1,e.inspectEnd=0,e.shots=0;const n=e.gun();e.drawEnd=this.time+(n?Le[n.id].draw:.45),this.emit({t:"draw",id:e.id,w:n==null?void 0:n.id})}inaccuracy(e){const t=e.gun();if(!t)return 0;const n=Le[t.id],i=e.speed(),r=n.moveSpeed,a=oa((i-r*.34)/(r*.66),0,1);let o=n.spread.base+n.spread.move*a+e.spreadFire;return!e.onGround&&!e.ladder&&(o+=n.spread.air),e.crouch>.5&&e.onGround&&(o*=n.spread.crouch),n.scope&&!e.input.alt&&(o+=4.5),o}weaponLogic(e,t){const n=e.input,i=e.gun(),r=this.time;if(e.spreadFire=i?e.spreadFire*Math.exp(-Le[i.id].spread.recover*t):0,(!n.fire||r-e.lastFire>.45)&&(e.punchP*=Math.exp(-t*6.5),e.punchY*=Math.exp(-t*6.5),r-e.lastFire>.3&&(e.shots=Math.max(0,e.shots-t*24))),e.slot===4)return this.grenadeLogic(e);if(e.slot===5){n.fire&&(e.input.use=!0);return}if(!i)return;const o=Le[i.id];if(r<e.drawEnd)return;if(e.reloading)if(o.shellReload)if(r>=e.reloadAdd&&i.reserve>0&&i.ammo<o.mag&&(i.ammo++,i.reserve--,e.reloadAdd=r+o.reload,(i.ammo>=o.mag||i.reserve<=0)&&(e.reloading=!1)),n.fire&&i.ammo>0)e.reloading=!1;else return;else{if(e.reloadAdd>0&&r>=e.reloadAdd){const h=o.mag-i.ammo,d=this.cfg.infiniteAmmo?h:Math.min(h,i.reserve);i.ammo+=d,this.cfg.infiniteAmmo||(i.reserve-=d),e.reloadAdd=0}if(r>=e.reloadEnd)e.reloading=!1;else return}if((n.reload&&!e.prevInput.reload||i.ammo===0&&n.fire&&o.mag>0)&&o.mag>0&&i.ammo<o.mag&&(i.reserve>0||this.cfg.infiniteAmmo)){e.reloading=!0,e.inspectEnd=0,e.shots=0,o.shellReload?e.reloadAdd=r+o.reload*.9:(e.reloadEnd=r+o.reload,e.reloadAdd=r+o.reload*o.reloadAt),this.emit({t:"reload",id:e.id,w:i.id}),this.sound(e,e.x,e.z,9,"reload");return}if(o.kind==="knife"){if(r>=e.nextFire&&(n.fire||n.alt)){const h=n.alt&&!n.fire;e.nextFire=r+(h?1:.45),e.knifeSwing=r,e.inspectEnd=0,this.emit({t:"knife",id:e.id,hard:h?1:0}),this.knife(e,h)}return}const l=n.fire&&!e.prevInput.fire;if(n.fire&&r>=e.nextFire&&(o.auto||l||e.triggerHeld===!1)){if(i.ammo<=0){l&&this.emit({t:"empty",id:e.id,w:i.id});return}o.auto||(e.triggerHeld=!0),this.fire(e,i),e.nextFire=r+60/o.rpm,e.inspectEnd=0}n.fire||(e.triggerHeld=!1)}fire(e,t){const n=Le[t.id];this.cfg.infiniteAmmo?t.ammo>1&&t.ammo--:t.ammo--;const i=this.inaccuracy(e)*Lo,r=n.recoil[Math.min(Math.floor(e.shots),n.recoil.length-1)],a=e.pitch+e.punchP*Lo*2,o=e.yaw-e.punchY*Lo*2;for(let c=0;c<n.pellets;c++){const l=this.r()*Math.PI*2,h=Math.sqrt(this.r())*i*(n.pellets>1?1:.5+this.r()*.5),d=a+Math.sin(l)*h,u=o+Math.cos(l)*h,f=Math.cos(d),p=-Math.sin(u)*f,x=Math.sin(d),m=-Math.cos(u)*f;this.bullet(e,t.id,e.x,e.eye,e.z,p,x,m,c===0)}e.punchP+=r[0]*n.kick*.5+(this.r()-.5)*n.recoilRandom,e.punchY+=r[1]*.5+(this.r()-.5)*n.recoilRandom,e.shots++,e.spreadFire+=n.spread.fire,e.lastFire=this.time,n.silent?this.sound(e,e.x,e.z,26,"shot"):this.sound(e,e.x,e.z,60,"shot")}bullet(e,t,n,i,r,a,o,c,l){const h=Le[t];let d=h.penetration,u=1,f=n,p=i,x=r,m=0,g=!1;const M=new Set;for(let w=0;w<4;w++){const _=this.world.trace(f,p,x,a,o,c,140-m);w===0&&this.tearSmoke(f,x,a,c,Math.min(_.dist,40));let y=null;for(const U of this.players){if(!U.alive||U===e||M.has(U.id))continue;const T=i1(U,f,p,x,a,o,c);T&&T.t<_.dist&&(!y||T.t<y.t)&&(y={p:U,t:T.t,zone:T.zone})}if(y){const U=m+y.t,T=U>h.range?Math.max(.25,1-(U-h.range)/10*h.falloff):1,N=f+a*y.t,F=p+o*y.t,H=x+c*y.t;if(l&&this.emit({t:"shot",id:e.id,w:t,x:n,y:i,z:r,ex:N,ey:F,ez:H,mat:"body",nx:-a,ny:-o,nz:-c,silent:!!h.silent}),l=!1,(this.enemies(e,y.p)||this.cfg.friendlyFire)&&this.damage(y.p,e,h.damage*T*u,y.zone,t,g,N,F,H),M.add(y.p.id),u*=.6,w===3)return;continue}const b=f+a*_.dist,v=p+o*_.dist,S=x+c*_.dist;if(l?(this.emit({t:"shot",id:e.id,w:t,x:n,y:i,z:r,ex:b,ey:v,ez:S,mat:_.mat,nx:_.normal[0],ny:_.normal[1],nz:_.normal[2],silent:!!h.silent}),l=!1):_.mat&&this.emit({t:"shot",id:-1,w:t,x:b,y:v,z:S,ex:b,ey:v,ez:S,mat:_.mat,nx:_.normal[0],ny:_.normal[1],nz:_.normal[2],silent:!0}),!(_.mat==="wood"||_.mat==="metal"||_.mat==="grate")||d<=0||_.cell<0)return;d--,g=!0,u*=_.mat==="wood"?.7:.5;let C=_.dist+.02,D=!1;for(let U=0;U<60;U++){C+=.04;const T=f+a*C,N=p+o*C,F=x+c*C;if(Math.floor(F)*this.world.w+Math.floor(T)!==_.cell||N>_.top){D=C-_.dist<1.3;break}}if(!D)return;m+=C,f+=a*C,p+=o*C,x+=c*C}}tearSmoke(e,t,n,i,r){const a=this.world,o=Math.hypot(n,i)||1;for(let c=.5;c<r;c+=.7){const l=Math.floor(t+i/o*c)*a.w+Math.floor(e+n/o*c);a.smoke[l]>0&&this.smokeHoles.set(l,this.time+.5)}}smokeBlocks(e,t,n,i,r,a){const o=this.world,c=Math.hypot(i-e,a-n);let l=0;for(let h=.4;h<c;h+=.5){const d=h/c,u=e+(i-e)*d,f=n+(a-n)*d,p=t+(r-t)*d,x=Math.floor(f)*o.w+Math.floor(u);if(o.smoke[x]>0&&!this.smokeHoles.has(x)&&p<o.m.cells[x].top+3.4&&(l+=.5,l>.9))return!0}return!1}knife(e,t){const n=-Math.sin(e.yaw),i=-Math.cos(e.yaw);let r=null,a=1.7;for(const l of this.players){if(!l.alive||l===e||!this.enemies(e,l))continue;const h=l.x-e.x,d=l.z-e.z,u=Math.hypot(h,d);u>a||Math.abs(l.y-e.y)>1.2||(h*n+d*i)/(u||1)<.55||this.world.los(e.x,e.eye,e.z,l.x,l.y+1.1,l.z,!1)&&(r=l,a=u)}if(!r)return;const o=-Math.sin(r.yaw)*n+-Math.cos(r.yaw)*i>.45,c=t?o?180:65:o?90:35;this.damage(r,e,c,"chest","messer",!1,r.x,r.y+1.2,r.z)}damage(e,t,n,i,r,a,o,c,l){if(!e.alive||this.phase==="over"||this.time<e.spawnProt)return;let h=n*(r in Le?jv[i]:1),d=!1;const u=r in Le?Le[r]:null;if((i==="head"?e.helmet:i!=="legs"&&e.armor>0)&&r!=="fall"&&r!=="brand"){let m=u?u.armorPen:.55;i==="head"&&(u!=null&&u.headOneShotHelmet)&&(m=1);const g=h*m;e.armor=Math.max(0,e.armor-(h-g)*.5),h=g,d=!0,e.armor<=0&&(e.helmet=!1)}u!=null&&u.bodyLethal&&(i==="chest"||i==="stomach"||i==="head")&&(h=Math.max(h,150)),h=Math.round(h);const p=Math.min(h,e.hp);e.hp-=h,e.tagEnd=this.time+yt.tagTime,i!=="legs"&&(e.vx*=.6,e.vz*=.6),t&&t!==e&&(e.hurtBy.set(t.id,(e.hurtBy.get(t.id)??0)+p),e.lastHurtBy=t.id,t.stats.damage+=p,t.roundDamage+=p);const x=e.hp<=0;this.emit({t:"hit",victim:e.id,attacker:(t==null?void 0:t.id)??-1,dmg:p,zone:i,x:o,y:c,z:l,killed:x,armor:d}),x&&this.kill(e,t,r,i==="head",a)}kill(e,t,n,i,r){e.alive=!1,e.hp=0,e.deadAt=this.time,e.stats.deaths++,e.planting=0,e.defusing=0,!t&&e.lastHurtBy>=0&&n==="fall"&&(t=this.byId(e.lastHurtBy));let a=-1;for(const[l,h]of e.hurtBy)if(h>=40&&l!==(t==null?void 0:t.id)){const d=this.byId(l);d&&d.squad!==e.squad&&(d.stats.assists++,a=l)}if(t&&t!==e)if(this.enemies(t,e)){t.stats.kills++,t.roundKills++,i&&t.stats.hs++;const l=n in Le?Le[n].killReward:300;this.cfg.mode!=="dm"&&(t.money=Math.min(sn.max,t.money+l))}else this.cfg.mode!=="dm"&&(t.stats.kills--,t.money=Math.max(0,t.money-300));if(this.emit({t:"kill",killer:(t==null?void 0:t.id)??-1,victim:e.id,w:n,head:i,wall:r,assist:a}),this.cfg.mode==="train")return;const o=e.primary??(e.secondary&&e.secondary.id!==ra[0]&&e.secondary.id!==ra[1]?e.secondary:null);o&&this.drops.push({id:this.nextId++,gun:{...o},res:!1,x:e.x,y:e.y+1,z:e.z,vy:0,t:this.time}),e.resonator&&(e.resonator=!1,this.res.state="dropped",this.res.carrier=-1,this.drops.push({id:this.nextId++,gun:null,res:!0,x:e.x,y:e.y+1,z:e.z,vy:0,t:this.time})),e.primary=null,e.nades=[],this.cfg.mode!=="dm"&&(e.secondary=null,e.armor=0,e.helmet=!1,e.kit=!1);const c=this.players.find(l=>l.alive&&l.bot&&l.squad===e.squad);if(c&&t&&this.r()<.6){const l=this.world.zoneName(t.x,t.z),h=this.world.zoneName(t.x,t.z,!0);this.radio(c,`${e.name} ist gefallen – Gegner ${l?"bei "+l:"in der Nähe"}.`,`${e.name} is down – enemy ${h?"at "+h:"close"}.`)}}dropGun(e,t){this.drops.push({id:this.nextId++,gun:{...t},res:!1,x:e.x-Math.sin(e.yaw)*.8,y:e.eye,z:e.z-Math.cos(e.yaw)*.8,vy:1.5,t:this.time})}dropCurrent(e){e.slot===1&&e.primary?(this.dropGun(e,e.primary),e.primary=null,this.setSlot(e,2)):e.slot===2&&e.secondary&&e.primary?(this.dropGun(e,e.secondary),e.secondary=null,this.setSlot(e,1)):e.slot===5&&e.resonator&&(e.resonator=!1,this.res.state="dropped",this.res.carrier=-1,this.drops.push({id:this.nextId++,gun:null,res:!0,x:e.x-Math.sin(e.yaw),y:e.eye,z:e.z-Math.cos(e.yaw),vy:1,t:this.time}),this.setSlot(e,e.primary?1:2))}updateDrops(e){for(const t of this.drops){const n=this.world.top(t.x,t.z);if(t.y>n&&(t.vy-=9.81*e,t.y=Math.max(n,t.y+t.vy*e)),!(this.time-t.t<.6))for(const i of this.players){if(!i.alive||i.dummy||Math.hypot(i.x-t.x,i.z-t.z)>.9||Math.abs(i.y-t.y)>1.5)continue;if(t.res){this.side(i)===1&&this.cfg.mode!=="dm"&&(i.resonator=!0,this.res.state="carried",this.res.carrier=i.id,t.t=1/0,this.emit({t:"pickup",id:i.id}),i.bot&&this.radio(i,"Resonator aufgenommen.","Picked up the resonator."));continue}if(!t.gun)continue;const r=Le[t.gun.id].slot,a=i.input.use&&!i.prevInput.use;if(r==="primary"&&(!i.primary||a)?(i.primary&&this.dropGun(i,i.primary),i.primary=t.gun,t.t=1/0,i.slot!==4&&this.setSlot(i,1),this.emit({t:"pickup",id:i.id,w:t.gun.id})):r==="secondary"&&(!i.secondary||a)&&(i.secondary&&this.dropGun(i,i.secondary),i.secondary=t.gun,t.t=1/0,this.emit({t:"pickup",id:i.id,w:t.gun.id})),t.t===1/0)break}}this.drops=this.drops.filter(t=>t.t!==1/0)}grenadeLogic(e){const t=e.input;if((!e.nade||!e.nades.includes(e.nade))&&(e.nade=e.nades[0]??null,!e.nade)){this.setSlot(e,e.primary?1:2);return}if(this.time<e.drawEnd)return;const n=e.prevInput.fire||e.prevInput.alt,i=t.fire||t.alt;if(i){e.triggerHeld=e.triggerHeld||t.fire,e.altHeld=e.altHeld||t.alt;return}if(n&&!i){const r=e.triggerHeld&&e.altHeld?.62:e.triggerHeld?1:.33;e.triggerHeld=e.altHeld=!1,this.throwNade(e,e.nade,r)}}throwNade(e,t,n){const i=e.nades.indexOf(t);if(i<0)return;e.nades.splice(i,1);const r=4+13*n,a=e.pitch+.08,o=Math.cos(a),c=-Math.sin(e.yaw)*o,l=Math.sin(a),h=-Math.cos(e.yaw)*o;this.nades.push({id:this.nextId++,kind:t,owner:e.id,x:e.x+c*.4,y:e.eye-.1,z:e.z+h*.4,vx:c*r+e.vx*.6,vy:l*r+e.vy*.4,vz:h*r+e.vz*.6,t0:this.time,rest:!1,restT:0,done:!1}),this.emit({t:"throw",id:e.id,kind:t}),e.nextFire=this.time+.4;const d={nebel:["Nebel raus!","Smoke out!"],blitz:["Blitz!","Flash out!"],spreng:["Sprengboje!","Frag out!"],brand:["Brandöl!","Fire out!"],koeder:["Köder liegt.","Decoy out."]};e.bot&&this.r()<.5&&this.radio(e,d[t][0],d[t][1]),e.nade=e.nades[0]??null,e.nade?e.drawEnd=this.time+.5:this.setSlot(e,e.primary?1:2)}predictThrow(e,t){const n=[],i=4+13*t,r=e.pitch+.08,a=Math.cos(r),o={id:0,kind:"spreng",owner:e.id,x:e.x-Math.sin(e.yaw)*a*.4,y:e.eye-.1,z:e.z-Math.cos(e.yaw)*a*.4,vx:-Math.sin(e.yaw)*a*i,vy:Math.sin(r)*i,vz:-Math.cos(e.yaw)*a*i,t0:0,rest:!1,restT:0,done:!1};for(let c=0;c<192&&!o.rest;c++)this.moveNade(o,qt.tick,!1),c%3===0&&n.push([o.x,o.y,o.z]);return n}moveNade(e,t,n){if(e.rest)return;const i=this.world;e.vy-=9.81*t;const r=3;for(let a=0;a<r;a++){const o=t/r,c=e.x+e.vx*o,l=e.y+e.vy*o,h=e.z+e.vz*o,d=i.top(c,h);if(l<d){const u=e.y>=i.top(c,h)-.02&&e.y>=d;let f=!1;if(u?(e.vy=-e.vy*.38,e.vx*=.72,e.vz*=.72,e.y=d+.001,f=!0):(i.top(c,e.z)>e.y&&(e.vx=-e.vx*.45,f=!0),i.top(e.x,h)>e.y&&(e.vz=-e.vz*.45,f=!0),f||(e.vx=-e.vx*.45,e.vz=-e.vz*.45)),n&&Math.hypot(e.vx,e.vy,e.vz)>1.4&&this.emit({t:"bounce",x:e.x,y:e.y,z:e.z,kind:e.kind}),Math.abs(e.vy)<.6&&Math.hypot(e.vx,e.vz)<.5&&e.y<=i.top(e.x,e.z)+.02){e.rest=!0,e.vx=e.vy=e.vz=0;return}continue}e.x=c,e.y=l,e.z=h}}updateNades(e){for(const t of this.nades){this.moveNade(t,e,!0),t.rest&&!t.restT&&(t.restT=this.time);const n=Pt[t.kind],i=this.time-t.t0;(t.kind==="nebel"?t.rest&&this.time-t.restT>.4||i>4:t.kind==="brand"&&(t.rest||t.vy<0&&t.y<this.world.top(t.x,t.z)+.15)&&i>.3||i>n.fuse)&&(t.done=!0,this.pop(t))}this.nades=this.nades.filter(t=>!t.done)}pop(e){var i,r;const t=this.world,n=this.byId(e.owner);if(this.emit({t:"pop",kind:e.kind,x:e.x,y:e.y,z:e.z,id:e.id}),this.sound(n,e.x,e.z,40,"nade"),e.kind==="nebel"){const a=t.fillSmoke(e.x,e.z,Pt.nebel.radius,e.id%6e4+1);this.clouds.push({id:e.id%6e4+1,kind:"nebel",x:e.x,y:e.y,z:e.z,cells:a,end:this.time+Pt.nebel.duration,owner:e.owner});for(const o of a)t.fire[o]=0}else if(e.kind==="brand"){const o=t.fillSmoke(e.x,e.z,Pt.brand.radius,0).filter(c=>Math.abs(t.m.cells[c].top-t.top(e.x,e.z))<.6&&!(t.smoke[c]>0)&&!t.inFlood(c%t.w,Math.floor(c/t.w))||t.inFlood(c%t.w,Math.floor(c/t.w))&&t.flood<-1);for(const c of o)t.fire[c]=this.time+Pt.brand.duration;this.clouds.push({id:e.id,kind:"brand",x:e.x,y:e.y,z:e.z,cells:o,end:this.time+Pt.brand.duration,owner:e.owner})}else if(e.kind==="spreng"){for(const a of this.players){if(!a.alive)continue;const o=Math.hypot(a.x-e.x,a.y+1-e.y,a.z-e.z);if(o>Pt.spreng.radius||!t.los(e.x,e.y+.3,e.z,a.x,a.y+1,a.z,!1)&&!t.los(e.x,e.y+.3,e.z,a.x,a.eye,a.z,!1))continue;const c=98*Math.pow(1-o/Pt.spreng.radius,1.4);n&&!this.enemies(n,a)&&n!==a&&!this.cfg.friendlyFire||this.damage(a,n,a.armor>0?c*.6:c,"chest","spreng",!1,a.x,a.y+1,a.z)}for(const a of this.clouds)if(a.kind==="nebel")for(const o of a.cells){const c=o%t.w+.5,l=Math.floor(o/t.w)+.5;Math.hypot(c-e.x,l-e.z)<3.2&&this.smokeHoles.set(o,this.time+1.8)}}else if(e.kind==="blitz")for(const a of this.players){if(!a.alive)continue;const o=e.x-a.x,c=e.y+.1-a.eye,l=e.z-a.z,h=Math.hypot(o,c,l);if(h>Pt.blitz.radius||!t.los(a.x,a.eye,a.z,e.x,e.y+.15,e.z,!0))continue;const d=Math.cos(a.pitch),u=-Math.sin(a.yaw)*d,f=Math.sin(a.pitch),p=-Math.cos(a.yaw)*d,x=(o*u+c*f+l*p)/(h||1),m=x>.5?1:x>0?.55:x>-.4?.18:.06,g=Math.min(1,m*(1-h/Pt.blitz.radius)*1.6);g<.05||(a.flashStart=this.time,a.flashEnd=this.time+.4+Pt.blitz.duration*1.6*g,a.flashPower=g,this.emit({t:"flash",id:a.id,power:g}))}else if(e.kind==="koeder"){const a=((i=n==null?void 0:n.primary)==null?void 0:i.id)??((r=n==null?void 0:n.secondary)==null?void 0:r.id)??"krabbe";this.clouds.push({id:e.id,kind:"brand",x:e.x,y:e.y,z:e.z,cells:[],end:this.time,owner:e.owner});const o={x:e.x,y:e.y,z:e.z,w:a,until:this.time+Pt.koeder.duration,next:this.time};this.decoys.push(o)}}updateClouds(){const e=this.world;for(const t of this.clouds)if(t.end<=this.time)if(t.kind==="nebel")e.clearSmoke(t.cells,t.id);else for(const n of t.cells)e.fire[n]<=this.time+.01&&(e.fire[n]=0);this.clouds=this.clouds.filter(t=>t.end>this.time);for(const t of this.clouds)t.kind==="brand"&&(t.cells=t.cells.filter(n=>e.smoke[n]>0?(e.fire[n]=0,!1):!0),t.cells.length||(t.end=this.time));for(const t of this.decoys)this.time>=t.next&&this.time<t.until&&(t.next=this.time+.18+this.r()*(this.r()<.3?.9:.25),this.emit({t:"decoy",x:t.x,y:t.y,z:t.z,w:t.w}),this.sounds.push({x:t.x,z:t.z,t:this.time,side:0,id:-2,r:45,kind:"shot"}));this.decoys=this.decoys.filter(t=>t.until>this.time)}useAction(e){const t=e.input,n=this.side(e),i=this.time;if(this.cfg.mode==="dm"||this.cfg.mode==="train")return;const r=t.use||e.slot===5&&t.fire;if(n===1&&e.resonator&&this.phase==="live"){const a=this.world.site(e.x,e.z);if(r&&a&&e.onGround){e.planting||(e.planting=i,this.emit({t:"plantStart",id:e.id,site:a}),this.sound(e,e.x,e.z,14,"res")),e.vx=e.vz=0,i-e.planting>=qt.plant&&(e.planting=0,e.resonator=!1,e.stats.plants++,e.money=Math.min(sn.max,e.money+sn.plantDefuse),this.res={state:"planted",carrier:-1,x:e.x,y:e.y,z:e.z,site:a,fuseEnd:i+qt.fuse,beep:i,plantedBy:e.id},this.phase="planted",this.emit({t:"plant",id:e.id,site:a}),this.emit({t:"phase",phase:"planted"}),this.radio(e,`Resonator sitzt an ${a}!`,`Resonator planted at ${a}!`),e.slot===5&&this.setSlot(e,e.primary?1:2));return}e.planting=0}else e.planting=0;if(n===0&&this.phase==="planted"&&this.res.state==="planted"){const a=Math.hypot(e.x-this.res.x,e.z-this.res.z);if(r&&a<1.4&&Math.abs(e.y-this.res.y)<1.2){if(e.defusing||(e.defusing=i,this.emit({t:"defuseStart",id:e.id}),this.sound(e,e.x,e.z,14,"res"),e.bot&&this.radio(e,"Ich schalte ab – deckt mich!","Shutting it down – cover me!")),e.vx=e.vz=0,i-e.defusing>=(e.kit?qt.defuseKit:qt.defuse)&&i<this.res.fuseEnd){e.defusing=-1,e.stats.defuses++,e.money=Math.min(sn.max,e.money+sn.plantDefuse),this.res.state="defused",this.emit({t:"defused",id:e.id}),this.endRound(0,"defuse"),e.defusing=-1;return}return}}e.defusing>0&&(e.defusing=0)}updateResonator(){const e=this.res;if(e.state==="carried"){const t=this.byId(e.carrier);t&&(e.x=t.x,e.y=t.y,e.z=t.z)}if(e.state==="dropped"){const t=this.drops.find(n=>n.res);t&&(e.x=t.x,e.y=t.y,e.z=t.z)}if(e.state==="planted"){const t=e.fuseEnd-this.time,n=t>20?1:t>10?2:t>5?4:8;this.time>=e.beep&&(e.beep=this.time+1/n,this.emit({t:"beep",x:e.x,y:e.y,z:e.z,rate:n}),this.sounds.push({x:e.x,z:e.z,t:this.time,side:1,id:-3,r:30,kind:"res"}))}}detonate(){const e=this.res;e.state="exploded",this.emit({t:"boom",x:e.x,y:e.y,z:e.z});for(const t of this.players){if(!t.alive)continue;const n=Math.hypot(t.x-e.x,t.z-e.z);n<18&&this.damage(t,null,500*Math.pow(1-n/18,1.2)+(n<9?100:0),"chest","boom",!1,t.x,t.y+1,t.z)}this.endRound(1,"boom")}checkElimination(){if(this.cfg.mode==="dm"||this.cfg.mode==="train")return;const e=this.players.some(n=>n.alive&&this.side(n)===1);this.players.some(n=>n.alive&&this.side(n)===0)?!e&&this.phase==="live"&&this.endRound(0,"elim"):this.endRound(1,"elim")}byId(e){return this.players.find(t=>t.id===e)??null}canSee(e,t,n=.25){if(!t.alive||this.time<e.flashEnd-.3)return!1;const i=t.x-e.x,r=t.z-e.z,a=Math.hypot(i,r);if(a<.01)return!0;const o=-Math.sin(e.yaw),c=-Math.cos(e.yaw);if((i*o+r*c)/a<n&&a>2.5)return!1;const l=[t.y+t.height-.12,t.y+t.height*.62,t.y+.35];for(const h of l)if(this.world.los(e.x,e.eye,e.z,t.x,h,t.z,!1)&&!this.smokeBlocks(e.x,e.eye,e.z,t.x,h,t.z))return!0;return!1}}const n1=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];function i1(s,e,t,n,i,r,a){const o=s.height,c=s.y+o-.14,l=.15;let h=null;{const f=e-s.x,p=t-c,x=n-s.z,m=f*i+p*r+x*a,g=f*f+p*p+x*x-l*l,M=m*m-g;if(M>=0){const w=-m-Math.sqrt(M);w>0&&(h={t:w,zone:"head"})}}const d=.3,u=i*i+a*a;if(u>1e-6){const f=e-s.x,p=n-s.z,x=f*i+p*a,m=f*f+p*p-d*d,g=x*x-u*m;if(g>=0){const M=Math.sqrt(g);for(const w of[(-x-M)/u,(-x+M)/u]){if(w<=0)continue;const _=t+r*w,y=s.y+o-.28;if(_<s.y||_>y)continue;const b=(_-s.y)/o;let v=b<.47?"legs":b<.6?"stomach":"chest";if(v==="chest"){const S=e+i*w-s.x,I=n+a*w-s.z;Math.abs(S*Math.cos(s.yaw)-I*Math.sin(s.yaw))>.2&&(v="arm")}(!h||w<h.t)&&(h={t:w,zone:v});break}}}return h}const Sd={pistol:["Pistole","Pistol"],smg:["Maschinenpistole","SMG"],shotgun:["Schrotflinte","Shotgun"],rifle:["Sturmgewehr","Rifle"],sniper:["Scharfschützengewehr","Sniper rifle"],mg:["Maschinengewehr","Machine gun"],knife:["Nahkampf","Melee"]},va={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class Fs{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const s1=new Xa(-1,1,1,-1,0,1);class r1 extends Et{constructor(){super(),this.setAttribute("position",new et([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new et([0,2,0,0,2,0],2))}}const a1=new r1;class cc{constructor(e){this._mesh=new me(a1,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,s1)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class o1 extends Fs{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof dn?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=vr.clone(e.uniforms),this.material=new dn({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new cc(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class Wh extends Fs{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){const i=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}}class l1 extends Fs{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class c1{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){const n=e.getSize(new ie);this._width=n.width,this._height=n.height,t=new pn(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:fn}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new o1(va),this.copyPass.material.blending=ki,this.timer=new V0}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());const t=this.renderer.getRenderTarget();let n=!1;for(let i=0,r=this.passes.length;i<r;i++){const a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),a.needsSwap){if(n){const o=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),c.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}Wh!==void 0&&(a instanceof Wh?n=!0:a instanceof l1&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){const t=this.renderer.getSize(new ie);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;const n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class h1 extends Fs{constructor(e,t,n=null,i=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Ke}render(e,t,n){const i=e.autoClear;e.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=i}}const u1={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Ke(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class Ns extends Fs{constructor(e,t=1,n,i){super(),this.strength=t,this.radius=n,this.threshold=i,this.resolution=e!==void 0?new ie(e.x,e.y):new ie(256,256),this.clearColor=new Ke(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new pn(r,a,{type:fn,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){const d=new pn(r,a,{type:fn,depthBuffer:!1});d.texture.name="UnrealBloomPass.h"+h,d.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(d);const u=new pn(r,a,{type:fn,depthBuffer:!1});u.texture.name="UnrealBloomPass.v"+h,u.texture.generateMipmaps=!1,this.renderTargetsVertical.push(u),r=Math.round(r/2),a=Math.round(a/2)}const o=u1;this.highPassUniforms=vr.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new dn({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];const c=[6,10,14,18,22];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(c[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new ie(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const l=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=l,this.bloomTintColors=[new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=vr.clone(va.uniforms),this.blendMaterial=new dn({uniforms:this.copyUniforms,vertexShader:va.vertexShader,fragmentShader:va.fragmentShader,premultipliedAlpha:!0,blending:Ei,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Ke,this._oldClearAlpha=1,this._basic=new Bi,this._fsQuad=new cc(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),i=Math.round(t/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new ie(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(e,t,n,i,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let o=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this._fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[c].uniforms.direction.value=Ns.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[c]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=Ns.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[c]),e.clear(),this._fsQuad.render(e),o=this.renderTargetsVertical[c];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=a}_getSeparableBlurMaterial(e){const t=[],n=e/3;for(let a=0;a<e;a++)t.push(.39894*Math.exp(-.5*a*a/(n*n))/n);const i=[],r=[];for(let a=1;a<e;a+=2){const o=t[a],c=a+1<e?t[a+1]:0,l=o+c;i.push((a*o+(a+1)*c)/l),r.push(l)}return new dn({defines:{KERNEL_PAIRS:i.length},uniforms:{colorTexture:{value:null},invSize:{value:new ie(.5,.5)},direction:{value:new ie(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:i},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new dn({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}}Ns.BlurDirectionX=new ie(1,0);Ns.BlurDirectionY=new ie(0,1);function d1(s){const t=s.w*4,n=s.d*4;let i=new Float32Array(t*n),r=new Float32Array(t*n);for(let l=0;l<n;l++)for(let h=0;h<t;h++){const d=s.m.cells[Math.floor(l/4)*s.w+Math.floor(h/4)];i[l*t+h]=d.ch==="w"?0:Math.min(1,Math.max(0,d.top/1.1))}const a=3;for(let l=0;l<2;l++){for(let h=0;h<n;h++)for(let d=0;d<t;d++){let u=0;for(let f=-a;f<=a;f++)u+=i[h*t+Math.min(t-1,Math.max(0,d+f))];r[h*t+d]=u/(2*a+1)}for(let h=0;h<n;h++)for(let d=0;d<t;d++){let u=0;for(let f=-a;f<=a;f++)u+=r[Math.min(n-1,Math.max(0,h+f))*t+d];i[h*t+d]=u/(2*a+1)}}const o=new Uint8Array(t*n);for(let l=0;l<o.length;l++)o[l]=i[l]*255;const c=new Jl(o,t,n,Ha);return c.magFilter=c.minFilter=un,c.unpackAlignment=1,c.needsUpdate=!0,c}const f1=`
varying vec3 vWp; varying vec3 vWn; uniform sampler2D uOcc; uniform vec2 uDim;
float npH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float npN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(npH(i), npH(i+vec2(1,0)), f.x), mix(npH(i+vec2(0,1)), npH(i+vec2(1,1)), f.x), f.y); }
float npF(vec2 p){ return npN(p)*0.55 + npN(p*2.13+7.1)*0.28 + npN(p*4.4+3.7)*0.17; }
`,p1=`
{ vec3 n = normalize(vWn); float side = 1.0 - step(0.5, abs(n.y)); float u = abs(n.x) > 0.5 ? vWp.z : vWp.x, y = vWp.y;
  npOcc = smoothstep(0.22, 0.75, texture2D(uOcc, (vWp.xz + n.xz * 0.55) / uDim).r);
  float big = npF(vec2(u * 0.22 + n.x * 9.0, y * 0.3 + n.z * 5.0)), fine = npF(vec2(u * 2.6, y * 2.6));
  vec3 col = diffuseColor.rgb * (0.78 + big * 0.5);
  // brick for some areas of the map (looks.ts)
  bool brick = __BRICK__;
  if (brick && side > 0.5) {
    vec2 q = vec2(u / 0.26, y / 0.085); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = fract(q); float id = npH(floor(q));
    vec2 aa = fwidth(vec2(u / 0.26, y / 0.085)); float far = clamp(1.0 - max(aa.x, aa.y) * 1.6, 0.0, 1.0);
    float m = smoothstep(0.0, 0.05 + aa.x, f.x) * smoothstep(0.0, 0.13 + aa.y, f.y);
    vec3 br = mix(vec3(0.24, 0.085, 0.055), vec3(0.36, 0.16, 0.10), mix(0.5, id, far)) * (0.7 + big * 0.7);
    col = mix(vec3(0.24, 0.225, 0.20), br, mix(0.82, m, far)) * (0.85 + fine * 0.3); npFlat = 0.75;
  }
  // painted dado in the colour of the area, chipped at the edges
  vec3 paintC = __PAINT__;
  float chip = smoothstep(0.30, 0.37, npF(vec2(u * 1.9, y * 2.3)) + smoothstep(0.0, 0.5, y) * 0.12);
  float band = side * chip * step(y, 1.32), line = side * chip * step(1.32, y) * step(y, 1.40);
  if (!brick) { col = mix(col, paintC * (0.75 + big * 0.55 + fine * 0.12), band * 0.92); col = mix(col, vec3(0.62, 0.40, 0.05) * (0.7 + fine * 0.5), line * 0.85); npGloss = band * 0.3; }
  // rain streaks from the top, splash dirt and algae at the foot
  float streak = smoothstep(0.5, 0.8, npN(vec2(u * 3.1, y * 0.16))) * smoothstep(0.8, 3.5, y); col *= 1.0 - side * streak * 0.38;
  float foot = exp(-max(y, 0.0) * 2.6) * side; col = mix(col, vec3(0.045, 0.060, 0.038), foot * (0.35 + 0.5 * fine));
  diffuseColor.rgb = col * (1.0 - npOcc * 0.45); }
`,m1=`
{ npOcc = smoothstep(0.02, 0.62, texture2D(uOcc, vWp.xz / uDim).r);
  float big = npF(vWp.xz * 0.13), p = npF(vWp.xz * 0.31 + 17.0) + (npN(vWp.xz * 3.0) - 0.5) * 0.05;
  npFlat = smoothstep(0.575, 0.625, p) * step(0.5, vWn.y); float damp = smoothstep(0.47, 0.60, p);
  diffuseColor.rgb *= (0.72 + big * 0.55) * mix(vec3(1.06, 1.0, 0.94), vec3(0.94, 1.0, 1.05), npN(vWp.xz * 0.07));
  diffuseColor.rgb *= 1.0 - damp * 0.38 - npFlat * 0.25; npGloss = damp * 0.35;
  diffuseColor.rgb *= 1.0 - npOcc * 0.62; }
`,g1=`
{ npOcc = exp(-max(vWp.y, 0.0) * 4.0) * (1.0 - step(0.5, vWn.y)) * 0.8; diffuseColor.rgb *= (0.8 + npF(vWp.xz * 0.9 + vWp.y) * 0.4) * (1.0 - npOcc * 0.6); }
`;function x1(s,e,t,n,i){return s.onBeforeCompile=r=>{r.uniforms.uOcc={value:t},r.uniforms.uDim={value:new ie(n.w,n.d)},r.vertexShader=r.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWp; varying vec3 vWn;`).replace("#include <project_vertex>",`#include <project_vertex>
vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = mat3(modelMatrix) * objectNormal;`),r.fragmentShader=r.fragmentShader.replace("#include <common>",`#include <common>
`+f1).replace("#include <map_fragment>",`#include <map_fragment>
float npOcc = 0.0, npFlat = 0.0, npGloss = 0.0;
`+(e==="wall"?p1.replace("__BRICK__",i.brick).replace("__PAINT__",i.paint):e==="ground"?m1:g1)).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor - npGloss, 0.05, 1.0);`+(e==="ground"?" roughnessFactor = mix(roughnessFactor, 0.05, npFlat);":"")).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal = normalize(mix(normal, nonPerturbedNormal, npFlat));`).replace("#include <aomap_fragment>",`#include <aomap_fragment>
reflectedLight.indirectDiffuse *= 1.0 - npOcc * 0.45; reflectedLight.indirectSpecular *= 1.0 - npOcc * 0.8;`)},s.customProgramCacheKey=()=>`np-${e}-${n.m.id}`,s}const ir={value:0},bd=`
uniform float uPost;
vec3 npDisplay(vec3 c, float cap){ if (uPost < 0.5) return c; vec3 y = min(pow(max(c, 0.0), vec3(2.2)), vec3(cap));
  vec3 a = 1.0 - 0.983729 * y, b = 0.0245786 - 0.4329510 * y, k = -0.000090537 - 0.238081 * y;
  return max((-b + sqrt(max(b * b - 4.0 * a * k, 0.0))) / (2.0 * a), 0.0) * 0.6 / 1.05; }
`,la={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class v1 extends Fs{constructor(){super(),this.isOutputPass=!0,this.uniforms=vr.clone(la.uniforms),this.material=new nd({name:la.name,uniforms:this.uniforms,vertexShader:la.vertexShader,fragmentShader:la.fragmentShader}),this._fsQuad=new cc(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ft.getTransfer(this._outputColorSpace)===wt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===zl?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Fl?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===kl?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Is?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Bl?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Gl?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Ol&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class Xh{constructor(e,t){P(this,"p");P(this,"lvl");P(this,"role","support");P(this,"goal",null);P(this,"goalKey","");P(this,"lane",[]);P(this,"laneI",0);P(this,"path",[]);P(this,"pi",0);P(this,"repathAt",0);P(this,"steerT",-9);P(this,"stuckT",0);P(this,"stuckRef",{x:0,z:0});P(this,"unstickUntil",0);P(this,"unstickDir",1);P(this,"jumpNext",!1);P(this,"target",-1);P(this,"reactEnd",0);P(this,"lastSeen",new Map);P(this,"mem",new Map);P(this,"aimVY",0);P(this,"aimVP",0);P(this,"errY",0);P(this,"errP",0);P(this,"headShot",!1);P(this,"burst",0);P(this,"pauseUntil",0);P(this,"strafe",1);P(this,"strafeT",0);P(this,"hold",null);P(this,"holdCrouch",!1);P(this,"lookAt",null);P(this,"lookUntil",0);P(this,"pathLookT",-9);P(this,"pathLookV",null);P(this,"nadePlan",null);P(this,"nadeStage",0);P(this,"nadeT",0);P(this,"nadeAim",null);P(this,"retreat",!1);P(this,"lastCall",0);P(this,"reloadWant",!1);P(this,"waitUntil",0);P(this,"scoped",!1);this.p=e,this.lvl=_d[t]}}class _1{constructor(e,t){P(this,"g");P(this,"brains",new Map);P(this,"level");P(this,"plans",{atk:"rushA",def:"212",site:"A"});P(this,"roundSeen",-1);P(this,"bought",-1);P(this,"liveSeen",-1);P(this,"stats",{stuck:0,repaths:0});this.g=e,this.level=t;for(const n of e.players)n.bot&&this.brains.set(n.id,new Xh(n,t))}addBrain(e){this.brains.set(e.id,new Xh(e,this.level))}update(){const e=this.g;if(e.cfg.mode!=="dm"&&e.round!==this.roundSeen&&e.phase==="buy"&&(this.roundSeen=e.round,this.newRound()),e.phase==="buy"&&this.bought!==e.round&&e.time-(e.phaseEnd-15)>1.2&&(this.bought=e.round,this.buyAll()),e.cfg.mode==="dm"&&this.bought!==1){this.bought=1;for(const t of this.brains.values())t.role="entry"}for(const t of this.brains.values()){const n=t.p;if(!n.alive){n.input={..._r(),yaw:n.yaw,pitch:n.pitch},t.target=-1,t.path=[];continue}this.think(t)}}newRound(){var c;const e=this.g,t=e.r,n=((c=this.brains.values().next().value)==null?void 0:c.lvl.tactics)??1,i=n>=2?["rushA","rushB","splitA","splitB","slowA","slowB","fakeA","fakeB"]:n===1?["rushA","rushB","slowA","slowB","splitA","splitB"]:["rushA","rushB"],r=n>=2?["212","212","stackA","stackB","push"]:["212"];this.plans.atk=i[Math.floor(t()*i.length)],this.plans.def=r[Math.floor(t()*r.length)],this.plans.site=this.plans.atk.endsWith("A")?"A":"B";const a=["entry","support","awp","flank","anchor"];let o=0;for(const l of this.brains.values())l.role=a[o++%5],l.target=-1,l.mem.clear(),l.lastSeen.clear(),l.path=[],l.goal=null,l.goalKey="",l.hold=null,l.retreat=!1,l.nadePlan=null,l.nadeStage=0,l.lane=[],l.laneI=0,l.waitUntil=0,l.scoped=!1,l.errY=l.errP=0;this.assign()}assign(){const e=this.g,t=[...this.brains.values()].filter(u=>e.side(u.p)===1),n=[...this.brains.values()].filter(u=>e.side(u.p)===0),i=this.plans.site,r=i==="A"?"B":"A",a=this.plans.atk,o=u=>e.world.m.lanes[u];t.forEach((u,f)=>{let p;a.startsWith("rush")?p=o(i)[f%2]:a.startsWith("split")||a.startsWith("slow")?p=o(i)[f%3]:p=f<2?o(r)[f%2]:o(i)[f%2],u.lane=p.map(m=>({x:m.x+.5,z:m.z+.5})),u.laneI=0,a.startsWith("slow")&&(u.waitUntil=e.phaseEnd-110+15+25+e.r()*10);const x=e.world.m.nadeSpots.filter(m=>m.site===i);if(x.length&&e.r()<u.lvl.nades){const m=x[f%x.length];u.nadePlan={kind:m.kind,from:{x:m.from.x+.5,z:m.from.z+.5},to:{x:m.to.x+.5,z:m.to.z+.5}}}});const c=e.world.m.holds,l=(u,f)=>{const p=c.filter(x=>x.site===u);return p[f%p.length]},h=this.plans.def==="stackA"?["A","A","A","mid","B"]:this.plans.def==="stackB"?["B","B","B","mid","A"]:["A","A","mid","B","B"],d={};n.forEach((u,f)=>{const p=h[f%5];d[p]=(d[p]??0)+1;const x=l(p,d[p]-1);u.hold={x:x.x,z:x.z,look:{x:x.look.x+.5,z:x.look.z+.5}},u.holdCrouch=e.r()<.3}),this.plans.def==="push"&&n[2]&&(n[2].lane=e.world.m.push)}buyAll(){const e=this.g;for(const t of[0,1]){const n=[...this.brains.values()].filter(l=>e.side(l.p)===t);if(!n.length)continue;const i=e.players.filter(l=>!l.bot&&e.side(l)===t).map(l=>l.money),r=(n.reduce((l,h)=>l+h.p.money,0)+i.reduce((l,h)=>l+h,0))/(n.length+i.length),a=e.round===1||e.round===e.half+1||n.every(l=>l.p.money<=1e3&&!l.p.primary),o=!a&&r<3100&&n.filter(l=>!l.p.primary).length>=3,c=o&&e.loss[n[0].p.squad]>=3&&r>2100;for(const l of n)this.buy(l,t,a,o&&!c,c)}}buy(e,t,n,i,r){const a=this.g,o=e.p,c=t===0?"lotse":"brecher",l=()=>{for(const h of["blitz","nebel","spreng","brand"])a.r()<.25+e.lvl.nades*.6&&o.money>300&&a.buy(o,h)};if(n){a.r()<.55?a.buy(o,"vest"):(a.buy(o,"blitz"),a.buy(o,"nebel"));return}if(i){o.money>1700&&a.r()<.35&&a.buy(o,"anker");return}if(!o.primary){if(r){a.buy(o,a.r()<.5?"stint":"kescher"),a.buy(o,"vest");return}e.role==="awp"&&o.money>=6200?a.buy(o,"leuchtturm"):e.role==="awp"&&o.money>=3300&&a.r()<.5?a.buy(o,"dorn"):o.money>=3700?a.buy(o,a.r()<.06&&o.money>6e3?"walross":c):o.money>=2400&&a.buy(o,a.r()<.6?"stint":"kescher")}o.money>=1e3?a.buy(o,"vestHelmet"):o.money>=650&&a.buy(o,"vest"),t===0&&o.money>=900&&a.r()<.7&&a.buy(o,"kit"),l()}think(e){const t=this.g,n=e.p,i={..._r(),yaw:n.input.yaw,pitch:n.input.pitch,slot:0,nade:null},r=t.time;if(t.phase==="buy"||t.phase==="over"){n.input=i;return}(t.tick+n.id)%3===0&&this.perceive(e);const a=e.target>=0?t.byId(e.target):null,o=!!a&&a.alive&&(e.lastSeen.get(a.id)??-9)>r-.12,c=this.pickSlot(e,o,a);if(i.slot=c,e.nadeStage>0&&this.doNade(e,i)){n.input=i;return}let l=null,h=null,d=!1;if(o&&a){this.combat(e,a,i),Math.hypot(a.x-n.x,a.z-n.z)<9&&e.lvl.tactics>=1&&(r>e.strafeT&&(e.strafe=-e.strafe,e.strafeT=r+.25+t.r()*.45),i.right=e.strafe),n.input=i,this.after(e,i);return}const u=n.gun();u&&Le[u.id].mag>0&&u.ammo<Le[u.id].mag*.45&&u.reserve>0&&r-Math.max(...e.lastSeen.values(),-9)>1.2&&(i.reload=!0);const f=[...e.mem.entries()].filter(([,m])=>r-m.t<5).sort((m,g)=>g[1].t-m[1].t)[0],p=t.side(n),x=t.res;if(t.cfg.mode==="dm")l=this.dmRoam(e);else if(p===1)if(n.resonator&&t.phase==="live"){const m=this.plans.site;t.world.site(n.x,n.z)?this.siteSafe(e)?(i.use=!0,d=!0,i.crouch=!0):l=this.laneGoal(e)??t.world.m.siteSpots[m][0]:l=this.laneGoal(e)??t.world.m.siteSpots[m][n.id%4]}else if(x.state==="dropped"&&t.phase==="live")l={x:x.x,z:x.z};else if(t.phase==="planted"&&x.site){const m=t.world.m.postplant[x.site][n.id%4];l={x:m.x,z:m.z},e.lvl.tactics>=1&&Math.hypot(n.x-x.x,n.z-x.z)<24&&t.players.some(M=>M.alive&&M.defusing>0&&r-M.defusing>.6+n.id%3*.4)?(l={x:x.x,z:x.z},h=l):Math.hypot(n.x-m.x,n.z-m.z)<1.2&&(h=m.look,d=!0,i.crouch=n.id%2===0)}else if(r<e.waitUntil&&e.laneI>=1)d=!0,h=e.lane[Math.min(e.laneI,e.lane.length-1)];else{const m=t.world.m.siteSpots[this.plans.site][(n.id+1)%4];l=this.laneGoal(e)??m,l===m&&Math.hypot(n.x-m.x,n.z-m.z)<.9&&(d=!0,h=this.sweep(e,{x:t.world.w/2,z:8}))}else if(t.phase==="planted"&&x.site){const m=Math.hypot(n.x-x.x,n.z-x.z),g=[...e.mem.values()].some(w=>r-w.t<2.5&&Math.hypot(w.x-x.x,w.z-x.z)<14),M=t.players.filter(w=>w.alive&&t.side(w)===0&&w!==n&&Math.hypot(w.x-x.x,w.z-x.z)<25).length;m<1.2&&(!g||x.fuseEnd-r<(n.kit?6:11))?(i.use=!0,i.crouch=!0,d=!0):!g||M>=1||x.fuseEnd-r<15?l={x:x.x,z:x.z}:l=this.free(x.x+(x.site==="A"?10:-6),x.z+8)}else if(e.lane.length&&e.laneI<e.lane.length&&r-t.roundStart<40)l=this.laneGoal(e);else if(e.hold){const m=e.hold;l={x:m.x,z:m.z},Math.hypot(n.x-m.x,n.z-m.z)<.9&&(d=!0,h=this.sweep(e,m.look),i.crouch=e.holdCrouch,i.walk=!0)}if(e.lvl.tactics>=1&&n.hp<30&&f&&!i.use&&t.phase!=="planted"){const m=t.players.filter(g=>g.alive&&g.squad===n.squad&&g!==n).sort((g,M)=>Math.hypot(g.x-n.x,g.z-n.z)-Math.hypot(M.x-n.x,M.z-n.z))[0];m&&Math.hypot(m.x-n.x,m.z-n.z)>4&&(l={x:m.x,z:m.z})}if(f&&!d&&!i.use){const m=f[1],g=Math.hypot(m.x-n.x,m.z-n.z);h={x:m.x,z:m.z},(e.role==="entry"||e.role==="flank"||t.cfg.mode==="dm")&&g<25&&!n.resonator&&t.phase!=="planted"&&(l={x:m.x,z:m.z}),g<18&&e.lvl.nades>.5&&n.nades.includes("spreng")&&t.r()<.004&&!t.world.los(n.x,n.eye,n.z,m.x,1,m.z)&&this.startNade(e,"spreng",m)}e.nadePlan&&!e.nadeStage&&Math.hypot(n.x-e.nadePlan.from.x,n.z-e.nadePlan.from.z)<2.2&&n.nades.includes(e.nadePlan.kind)&&t.phase==="live"&&(this.startNade(e,e.nadePlan.kind,e.nadePlan.to),e.nadePlan=null),l&&!d&&this.steer(e,l,i),h||(h=this.pathLook(e)),h&&this.turnTo(e,Math.atan2(-(h.x-n.x),-(h.z-n.z)),-.02,i,4.2),i.use&&(p!==1||n.resonator)&&(i.fwd=0,i.right=0),n.input=i,this.after(e,i)}after(e,t){const n=this.g;if(e.jumpNext&&(t.jump=!0,e.jumpNext=!1),n.time-e.lastCall>6){const i=[...e.mem.entries()].filter(([,r])=>r.seen&&n.time-r.t<.5);if(i.length>=2){const r=i[0][1],a=n.world.zoneName(r.x,r.z),o=n.world.zoneName(r.x,r.z,!0);a&&(n.radio(e.p,`${i.length===2?"Zwei":i.length===3?"Drei":"Viele"} bei ${a}!`,`${i.length} at ${o}!`),e.lastCall=n.time)}}if(n.res.state==="dropped"&&n.time-e.lastCall>8&&n.side(e.p)===1&&n.r()<.01){const i=n.world.zoneName(n.res.x,n.res.z);n.radio(e.p,`Resonator liegt ${i?"bei "+i:"am Boden"}.`,`Resonator is down ${i?"at "+n.world.zoneName(n.res.x,n.res.z,!0):""}.`),e.lastCall=n.time}}pickSlot(e,t,n){const i=e.p;return e.nadeStage>0?4:i.primary&&(i.primary.ammo>0||i.primary.reserve>0)?t&&n&&i.primary.ammo===0&&i.secondary&&i.secondary.ammo>0?2:1:i.secondary&&(i.secondary.ammo>0||i.secondary.reserve>0)?2:3}perceive(e){var o;const t=this.g,n=e.p,i=t.time;let r=null,a=1e9;for(const c of t.players){if(!c.alive||!t.enemies(n,c))continue;const l=Math.hypot(c.x-n.x,c.z-n.z)<2.2;if(t.canSee(n,c,l?-1:.2)){const h=Math.hypot(c.x-n.x,c.z-n.z),d=e.lastSeen.get(c.id)??-9;e.lastSeen.set(c.id,i),e.mem.set(c.id,{x:c.x,z:c.z,t:i,seen:!0});const u=h-(c.id===e.target?6:0);u<a&&(a=u,r=c),i-d>1.2&&(c.id,e.target)}}if(r&&r.id!==e.target){const c=i-(((o=e.mem.get(r.id))==null?void 0:o.t)??-9)>0&&i-(e.lastSeen.get(r.id)??-9)<.2,l=e.lvl.react;e.target=r.id,e.reactEnd=i+l[0]+t.r()*(l[1]-l[0])*(c?1:.5),e.headShot=t.r()<.18+e.lvl.tactics*.12;const h=e.lvl.aimErr*Math.PI/180,d=Math.hypot(r.x-n.x,r.z-n.z);e.errY=(t.r()-.5)*2*h*(1.4+6/(d+2)),e.errP=(t.r()-.5)*h*(1.2+4/(d+2)),e.burst=0,e.pauseUntil=0}else!r&&e.target>=0&&i-(e.lastSeen.get(e.target)??-9)>1.5&&(e.target=-1);for(const c of t.sounds){if(i-c.t>.06||c.id===n.id)continue;const l=c.id>=0?t.byId(c.id):null;if(l&&!t.enemies(n,l)||c.id===-3&&t.side(n)===1)continue;const h=Math.hypot(c.x-n.x,c.z-n.z);if(h>c.r)continue;const d=1.5+h*.12,u=c.id>=0?c.id:-100-Math.floor(c.x),f=e.mem.get(u);(!f||!f.seen||i-f.t>.5)&&e.mem.set(u,{x:c.x+(t.r()-.5)*d,z:c.z+(t.r()-.5)*d,t:i,seen:!1}),h<c.r*.7&&i>e.lookUntil&&t.r()<.5&&(e.lookAt={x:c.x,z:c.z},e.lookUntil=i+1.2)}for(const[c,l]of e.mem)i-l.t>8&&e.mem.delete(c)}siteSafe(e){const t=this.g.time;return![...e.mem.values()].some(n=>n.seen&&t-n.t<1.5&&Math.hypot(n.x-e.p.x,n.z-e.p.z)<20)}combat(e,t,n){const i=this.g,r=e.p,a=i.time,o=r.gun(),c=o?Le[o.id]:null,l=t.x-r.x,h=t.z-r.z,d=Math.hypot(l,h),u=e.headShot?t.y+t.height-.14:t.y+t.height*.66,f=.05*(1-e.lvl.tactics*.2),p=t.x+t.vx*f,x=t.z+t.vz*f;e.errY*=Math.exp(-.015625*(.9+e.lvl.tactics*.5)),e.errP*=Math.exp(-.015625*(.9+e.lvl.tactics*.5));const m=Math.hypot(t.vx,t.vz)>2,g=e.lvl.aimErr*Math.PI/180*(m?.35:.12)*.05;e.errY+=(i.r()-.5)*g,e.errP+=(i.r()-.5)*g;let M=Math.atan2(-(p-r.x),-(x-r.z))+e.errY,w=Math.atan2(u-r.eye,Math.hypot(p-r.x,x-r.z))+e.errP;const _=.35+e.lvl.tactics*.18;w-=r.punchP*Math.PI/180*2*_,M+=r.punchY*Math.PI/180*2*_;const y=a<e.reactEnd;if(this.turnTo(e,M,w,n,y?e.lvl.aimSpeed*.35:e.lvl.aimSpeed),y||!c||!o)return;d>8&&c.kind!=="smg"&&c.kind!=="shotgun"?(n.fwd=0,n.right=0):c.kind==="shotgun"&&d>5&&(n.fwd=1),c.scope&&(n.alt=!0);const b=ca(r.input.yaw,M),v=r.input.pitch-w,S=Math.max(.8*Math.PI/180,Math.atan2(.22,d))*(d<6?2.2:1);if(Math.abs(b)>S*2.4||Math.abs(v)>S*2.4||c.scope&&r.speed()>1.2)return;if(o.ammo===0){n.reload=!0;return}if(a<e.pauseUntil)return;const I=d>22?Math.max(2,e.lvl.burst-2):d>12?e.lvl.burst:30;c.auto?(n.fire=!0,e.burst++,e.burst>=I*2.2&&(e.burst=0,e.pauseUntil=a+.22+i.r()*.18)):(n.fire=!r.prevInput.fire,c.kind==="pistol"&&d>15&&a-r.lastFire<.32&&(n.fire=!1))}turnTo(e,t,n,i,r){const o=e.p,c=r,l=.62,h=ca(t,o.input.yaw),d=n-o.input.pitch;e.aimVY+=(c*c*h-2*l*c*e.aimVY)*.015625,e.aimVP+=(c*c*d-2*l*c*e.aimVP)*.015625;const u=14;e.aimVY=Math.max(-u,Math.min(u,e.aimVY)),e.aimVP=Math.max(-u,Math.min(u,e.aimVP)),i.yaw=o.input.yaw+e.aimVY*.015625,i.pitch=Math.max(-1.3,Math.min(1.3,o.input.pitch+e.aimVP*.015625))}sweep(e,t){const n=e.p,i=this.g.time,r=Math.atan2(t.x-n.x,t.z-n.z),a=r+Math.sin(i*.6+n.id)*.35;return e.lookAt&&i<e.lookUntil?e.lookAt:{x:n.x+Math.sin(a)*10,z:n.z+Math.cos(a)*10}}laneGoal(e){const t=e.p;for(;e.laneI<e.lane.length&&Math.hypot(t.x-e.lane[e.laneI].x,t.z-e.lane[e.laneI].z)<2.5;)e.laneI++;return e.laneI<e.lane.length?e.lane[e.laneI]:null}dmRoam(e){const t=this.g,n=e.p,i=t.world.m.holds;if(!e.goal||Math.hypot(n.x-e.goal.x,n.z-e.goal.z)<2){const r=t.world.m.roam,a=[...i.map(o=>({x:o.x,z:o.z})),...r];e.goal=a[Math.floor(t.r()*a.length)]}return e.goal}steer(e,t,n){const i=this.g,r=e.p,a=i.time;a-e.steerT>.1&&(e.stuckT=a,e.stuckRef={x:r.x,z:r.z}),e.steerT=a;const o=`${Math.floor(t.x)},${Math.floor(t.z)}`;for((o!==e.goalKey||a>e.repathAt||!e.path.length)&&(e.goalKey=o,e.repathAt=a+2.5,e.path=Md(i.world,r.x,r.z,t.x,t.z)??[],e.pi=0,this.stats.repaths++);e.pi<e.path.length;){const d=e.path[e.pi],u=e.path[e.pi+1],f=Math.hypot(d.x-r.x,d.z-r.z);if(f<.12||f<.55&&(!u||this.walkLine(r.x,r.z,u.x,u.z)))e.pi++;else break}for(let d=Math.min(e.path.length-1,e.pi+4);d>e.pi;d--){const u=e.path[d];if(this.walkLine(r.x,r.z,u.x,u.z)){e.pi=d;break}}const c=e.path[e.pi]??(Math.hypot(t.x-r.x,t.z-r.z)>.3?t:null);if(!c)return;a-e.stuckT>2&&(Math.hypot(r.x-e.stuckRef.x,r.z-e.stuckRef.z)<.4&&Math.hypot(t.x-r.x,t.z-r.z)>1.2&&!r.planting&&!r.defusing&&(e.repathAt=0,e.unstickUntil=a+.6,e.unstickDir=i.r()<.5?-1:1,e.jumpNext=!0,this.stats.stuck++),e.stuckT=a,e.stuckRef={x:r.x,z:r.z});const l=Math.atan2(-(c.x-r.x),-(c.z-r.z)),h=ca(l,r.input.yaw);n.fwd=Math.cos(h),n.right=-Math.sin(h),a<e.unstickUntil&&(n.right=e.unstickDir,n.fwd=.3),this.plans.atk.startsWith("slow")&&i.side(r)===1&&i.world.site(r.x,r.z)===null&&a-i.roundStart<55&&e.lvl.tactics>=2&&(n.walk=!0)}free(e,t){const n=this.g.world,i=Math.floor(e),r=Math.floor(t);for(let a=0;a<6;a++)for(let o=-a;o<=a;o++)for(let c=-a;c<=a;c++)if(Math.max(Math.abs(c),Math.abs(o))===a&&n.walkable(i+c,r+o)&&n.m.cells[(r+o)*n.w+i+c].top<.6)return{x:i+c+.5,z:r+o+.5};return{x:e,z:t}}walkLine(e,t,n,i){const r=this.g.world,a=Math.hypot(n-e,i-t),o=r.top(e,t);for(let c=.3;c<a;c+=.3){const l=e+(n-e)*c/a,h=t+(i-t)*c/a;for(const[d,u]of[[.36,0],[-.36,0],[0,.36],[0,-.36],[.26,.26],[-.26,.26],[.26,-.26],[-.26,-.26]]){const f=r.cell(l+d,h+u);if(Math.abs(f.top-o)>.5||f.mat==="rail"||f.top<-1)return!1}}return!0}pathLook(e){const t=e.p,n=this.g.time;if(e.lookAt&&n<e.lookUntil)return e.lookAt;if(n-e.pathLookT>.3){e.pathLookT=n,e.pathLookV=null;const i=this.g.world;for(let r=Math.min(e.path.length-1,e.pi+10);r>=e.pi;r-=2){const a=e.path[r];if(Math.hypot(a.x-t.x,a.z-t.z)>1.5&&i.los(t.x,t.eye,t.z,a.x,i.top(a.x,a.z)+1.5,a.z,!1)){e.pathLookV=a;break}}if(!e.pathLookV){const r=e.path[Math.min(e.path.length-1,e.pi+2)];e.pathLookV=r&&Math.hypot(r.x-t.x,r.z-t.z)>.8?r:null}}return e.pathLookV}startNade(e,t,n){const i=e.p,r=this.g,a=Math.hypot(n.x-i.x,n.z-i.z),o=r.world.top(n.x,n.z)-i.eye;for(const c of[.33,.62,1]){const l=4+13*c,h=l*l,d=9.81,u=h*h-d*(d*a*a+2*o*h);if(u<0)continue;const f=Math.atan((h-Math.sqrt(u))/(d*a));e.nadeAim={yaw:Math.atan2(-(n.x-i.x),-(n.z-i.z)),pitch:f-.08,power:c},e.nadeStage=1,e.nadeT=r.time,i.input.nade=t,e.lastCall=r.time-3;return}}doNade(e,t){const n=this.g,i=e.p,r=e.nadeAim;if(!r||n.time-e.nadeT>3)return e.nadeStage=0,!1;t.slot=4,t.nade=i.input.nade,t.fwd=0,t.right=0,this.turnTo(e,r.yaw,r.pitch,t,9);const a=Math.abs(ca(i.input.yaw,r.yaw))<.03&&Math.abs(i.input.pitch-r.pitch)<.03;return i.slot!==4||n.time<i.drawEnd?!0:e.nadeStage===1&&a?(e.nadeStage=2,t.fire=r.power>.5,t.alt=r.power<.9,!0):(e.nadeStage===2&&(e.nadeStage=0,e.nadeAim=null),!0)}}const ca=(s,e)=>{let t=s-e;for(;t>Math.PI;)t-=Math.PI*2;for(;t<-Math.PI;)t+=Math.PI*2;return t},yn=Math.PI/2,M1=Math.PI,_a={siel:{sun:[-100,38,-32],sunColor:16757626,sunPower:3,hemi:[10335428,2830902,1.35],exposure:1.05,sky:{top:[.22,.33,.43],mid:[.62,.62,.62],hor:[.95,.66,.45],glow:[1,.62,.32]},fog:[9411491,45,330],wall:[150,154,152],containers:[[150,52,36],[20,92,100],[196,160,70]],brick:"(vWp.x > 36.5 && vWp.x < 46.5 && vWp.z > 48.0 && vWp.z < 88.5) || (vWp.x > 27.5 && vWp.x < 48.5 && vWp.z > 29.5 && vWp.z < 40.5)",paint:"vWp.z < 35.0 ? (vWp.x < 29.0 ? vec3(0.020, 0.125, 0.145) : vWp.x > 49.0 ? vec3(0.27, 0.060, 0.030) : vec3(0.10, 0.13, 0.14)) : vWp.z > 87.0 ? vec3(0.25, 0.085, 0.04) : vWp.x < 28.0 ? vec3(0.05, 0.16, 0.15) : vec3(0.10, 0.12, 0.12)",signs:[["PUMPENHALLE A",9,12,0],["TROCKENDOCK B",56,12,0],["SCHLEUSENHAUS",35,32,0],["KAIMAUER",2,60,yn],["SPÜLKANAL",66,82,yn],["GASSE",38,76,yn],["UNTERFÜHRUNG",54,45,0],["PIER",28,39,M1]],lamps:[[9,12,0],[56,12,0],[35,32,0],[2,50,yn],[2,75,yn],[66,60,yn],[38,58,yn],[32,2,0],[48,2,0],[30,88,0]],gauges:[[66,60],[66,74]],bollards:{x:10.4,z0:44,z1:84,step:8},lighthouse:[-24,70],turbines:[[-60,20],[-80,60],[-70,110],[130,40],[140,90]],menu:{cam:[7.4,1.72,41.4],at:[9.4,1.2,46.4],a:[8.3,45.2,-.35],b:[9.7,46.3,.3]}},werft:{sun:[78,44,46],sunColor:16767400,sunPower:3.3,hemi:[11849702,3423042,1.3],exposure:1.05,sky:{top:[.17,.36,.6],mid:[.56,.72,.83],hor:[.93,.83,.72],glow:[1,.8,.55]},fog:[11123915,38,280],wall:[158,160,156],containers:[[38,78,122],[168,84,34],[120,126,124]],brick:"(vWp.x > 36.5 && vWp.x < 71.5 && vWp.z > 47.9 && vWp.z < 87.9) || (vWp.x > 29.5 && vWp.x < 54.5 && vWp.z > 11.5 && vWp.z < 42.1)",paint:"vWp.z < 42.5 ? (vWp.x < 30.0 ? vec3(0.030, 0.095, 0.20) : vWp.x > 54.0 ? vec3(0.30, 0.125, 0.020) : vec3(0.12, 0.13, 0.13)) : vWp.z > 87.5 ? vec3(0.25, 0.085, 0.04) : vWp.x < 36.0 ? vec3(0.07, 0.13, 0.17) : vec3(0.14, 0.12, 0.09)",signs:[["SCHIFFBAUHALLE A",8,12,0],["KRANHOF B",60,12,0],["HELLING",37,14,0],["DOCKKAI",4,62,yn],["KESSELGASSE",40,74,yn],["SEGELHAUS",54,54,0],["FLUTRINNE",71,76,yn],["WERFTLEITUNG",33,3,0]],lamps:[[8,12,0],[60,12,0],[37,14,0],[20,42,0],[4,56,yn],[40,54,yn],[54,54,0],[71,58,yn],[48,3,0],[24,88,0]],gauges:[[71,54],[71,68]],bollards:{x:12.4,z0:52,z1:78,step:6},lighthouse:[118,74],turbines:[[-60,10],[-90,60],[-70,120],[30,-90],[120,-40]],menu:{cam:[6.4,1.75,50.2],at:[10.6,1.25,55.6],a:[8.9,54.3,-.4],b:[10.5,55.2,.25]}}},qh=new Map,Rt=(s,e=.6,t=.2,n={})=>{const i=`${s}/${e}/${t}/${n.side??0}`;let r=qh.get(i);return r||qh.set(i,r=new Ge({color:s,roughness:e,metalness:t,...n})),r},nt=(s,e,t,n,i,r,a=0,o=0,c=0)=>{const l=new me(e,t);return l.position.set(n,i,r),l.rotation.set(a,o,c),l.castShadow=l.receiveShadow=!0,s.add(l),l},kt=(s,e,t)=>new pi(s,e,t);function y1(s,e,t){const n=new ot,i=20,r=4.2-t-.7,a=t+.7,o=(g,M)=>{const w=Math.min(1,Math.pow(g*3.4+.02,.62)),_=g>.86?1-(g-.86)*1.1:1;return 3.96*w*_*Math.min(1,.34+Math.pow(M,.55)*.68)},c=44,l=14,h=(g,M,w)=>{const _=[],y=[];for(const S of[-1,1]){const I=_.length/3;for(let C=0;C<=c;C++)for(let D=0;D<=l;D++){const U=C/c,T=g+(M-g)*D/l;_.push(s+S*o(U,T),a+T*r,e+.15+U*(i-.3))}for(let C=0;C<c;C++)for(let D=0;D<l;D++){const U=I+C*(l+1)+D,T=U+l+1;S>0?y.push(U,U+1,T,T,U+1,T+1):y.push(U,T,U+1,T,T+1,U+1)}}const b=new Et;b.setAttribute("position",new et(_,3)),b.setAttribute("uv",new et(new Float32Array(_.length/3*2),2)),b.setIndex(y),b.computeVertexNormals();const v=new me(b,w);v.castShadow=v.receiveShadow=!0,n.add(v)};h(0,.46,Rt(9187106,.75,.1,{side:rn})),h(.46,.5,Rt(15131350,.6,.1,{side:rn})),h(.5,1,Rt(1916764,.5,.25,{side:rn}));const d=new Xi;for(let g=0;g<=12;g++)d.lineTo(o(1,g/12),a+g/12*r);for(let g=12;g>=0;g--)d.lineTo(-o(1,g/12),a+g/12*r);nt(n,new Ua(d),Rt(1916764,.5,.25,{side:rn}),s,0,e+i-.15);const u=new Xi;for(let g=0;g<=c;g++)u.lineTo(o(g/c,1),-(e+.15+g/c*(i-.3)));for(let g=c;g>=0;g--)u.lineTo(-o(g/c,1),-(e+.15+g/c*(i-.3)));nt(n,new Ua(u),Rt(8018490,.85,0),s,4.18,0,-Math.PI/2);for(const g of[.62,.8])for(let M=2;M<18;M++)for(const w of[-1,1])if(M%3){const _=M/19;nt(n,new vn(.17,.035,8,20),Rt(13214010,.35,.8),s+w*(o(_,g)+.01),a+g*r,e+.15+_*(i-.3),0,Math.PI/2)}const f=Rt(15328988,.55,.05),p=Rt(2111556,.12,.5),x=Rt(11617324,.6,.2),m=Rt(5924203,.45,.7);nt(n,kt(5,2.3,4.4),f,s,5.35,e+15.2),nt(n,kt(4.2,1.9,3.2),f,s,7.4,e+14.9),nt(n,kt(4.3,.75,3.3),p,s,7.65,e+14.9),nt(n,kt(4.8,.14,3.9),Rt(1916764),s,8.42,e+14.9),nt(n,new gt(.62,.72,2.6,24),x,s,7.7,e+18.1),nt(n,new gt(.65,.65,.4,24),Rt(1843750),s,9,e+18.1),nt(n,new gt(.07,.11,6,10),f,s,11.2,e+14.9),nt(n,kt(2.4,.08,.08),f,s,12.6,e+14.9),nt(n,kt(3.4,.7,4.4),m,s,4.5,e+8.4);for(const g of[-1,1])nt(n,new gt(.09,.12,4.4,10),Rt(13214010),s+g*.9,6.3,e+5.2,0,0,g*.22);for(let g=1;g<10;g++)nt(n,kt(1.5,.75,.5),Rt(7032372,.9,0),s,t+.36,e+g*2);for(let g=2;g<10;g+=2)for(const M of[-1,1]){const w=nt(n,new gt(.1,.1,5.4,10),Rt(9071176,.9,0),s+M*5.9,t+2,e+g*2,0,0,M*1.02);w.rotation.order="ZYX"}return n}function jh(s,e,t,n,i){const r=new ot,a=Rt(9148317,.4,.8),o=Rt(10122832,.9,0),c=new gt(.035,.035,i-n+1.1,8);for(let l=0;l<=t;l+=2.5)for(const h of[-.45,.45])nt(r,c,a,s+h,(i+n+1.1)/2,e+l);for(let l=n+1.9;l<=i+.01;l+=1.9){nt(r,kt(.95,.06,t+.4),o,s,l,e+t/2);for(const h of[-.45,.45])nt(r,kt(.04,.04,t),a,s+h,l+1,e+t/2)}return r}function S1(s,e,t,n){const i=new ot,r=Rt(14262814,.5,.35),a=Rt(2765624,.5,.5),o=7,c=e-s,l=(s+e)/2;for(const d of[s,e]){for(const u of[-1.8,1.8])nt(i,kt(.55,o,.55),r,d,n+o/2,t+u),nt(i,kt(.9,.5,1.2),a,d,n+.25,t+u);nt(i,kt(.4,.4,4),r,d,n+o*.5,t),nt(i,kt(.3,.3,4.9),r,d,n+o*.75,t,.8)}for(const d of[-1.2,1.2])nt(i,kt(c+5,.9,.45),r,l,n+o+.4,t+d),nt(i,kt(c+5,.12,.7),a,l,n+o+.9,t+d);for(let d=s-2;d<=e+2;d+=2.6)nt(i,kt(.2,.2,2.4),r,d,n+o+.4,t);const h=new ot;h.name="trolley",h.position.set(l,n+o,t),i.add(h),nt(h,kt(2.2,.8,2.9),a,0,1.2,0),nt(h,kt(1.5,1.5,1.5),Rt(15328988,.5),1.7,-.9,0),nt(h,kt(1.52,.7,1.52),Rt(2111556,.1,.5),1.7,-.75,0);for(const d of[-.5,.5])nt(h,new gt(.025,.025,5,6),a,d*.6,-1.6,0);return nt(h,kt(1.4,.35,.5),r,0,-4.2,0),nt(h,new vn(.28,.07,8,18,4.6),a,0,-4.75,0),i}function Yh(s){const e=new ot,t=Rt(8010280,.9,0),n=Rt(14867661,.8,0),i=r=>2-r/s*.9;nt(e,new gt(i(s),2,s,28),t,0,s/2,0);for(const r of[s*.8,s*.9])nt(e,new gt(i(r+.8)+.05,i(r-.8)+.05,1.6,28),n,0,r,0);return nt(e,new gt(1.35,1.2,.8,28),t,0,s,0),e}function b1(s,e,t){const n=new ot,i=Rt(10506797,.7,.4),r=Rt(5924203,.5,.6);for(let a=0;a<t;a++){const o=5.2-a*.55,c=nt(n,new vn(o,.16,8,30,Math.PI),i,s,5.6,e+a*1.7);c.scale.y=1.15}return nt(n,kt(.3,.3,t*1.7),r,s,5.6+5.2*1.15-.3,e+(t-1)*.85,.36),n}function $h(s){const e=new ot,t=Rt(4938325,.5,.6),n=Rt(2765624,.5,.6);nt(e,new gt(1.25,1.25,s,28),t,0,1.45,0,Math.PI/2);for(let i=0;i<=4;i++)nt(e,new vn(1.27,.06,8,32),n,0,1.45,-s/2+i*s/4);for(const i of[-1,1])nt(e,new xn(1.25,24,12),t,0,1.45,i*s/2).scale.z=.35,nt(e,kt(2,.7,.5),n,0,.3,i*s*.3);return nt(e,new gt(.35,.35,1.1,18),n,0,3,s*.2),e}function Si(s,e=!1){const t=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,c=new Et;c.morphTargetsRelative=o;let l=0;for(let h=0;h<s.length;++h){const d=s[h];let u=0,f=0;if(t!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in d.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(d.attributes[p]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in d.morphAttributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(d.morphAttributes[p].length!==s[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(d.morphAttributes[p]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let p;if(t)p=d.index.count;else if(d.attributes.position!==void 0)p=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,p,h),l+=p}}if(t){let h=0;const d=[];for(let u=0;u<s.length;++u){const f=s[u].index;for(let p=0;p<f.count;++p)d.push(f.getX(p)+h);h+=s[u].attributes.position.count}c.setIndex(d)}for(const h in r){const d=Kh(r[h]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,d)}for(const h in a){const d=a[h][0].length;if(d!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let u=0;u<d;++u){const f=[];for(let x=0;x<a[h].length;++x)f.push(a[h][x][u]);const p=Kh(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(p)}}}return c}function Kh(s){let e,t,n,i=-1,r=0;for(let l=0;l<s.length;++l){const h=s[l];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const d=h.isInterleavedBufferAttribute?wn:h.gpuType;if(i===-1&&(i=d),i!==d)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}const a=new e(r),o=new gn(a,t,n);let c=0;for(let l=0;l<s.length;++l){const h=s[l];if(h.isInterleavedBufferAttribute){const d=c/t;for(let u=0,f=h.count;u<f;u++)for(let p=0;p<t;p++){const x=h.getComponent(u,p);o.setComponent(u+d,p,x)}}else a.set(h.array,c);c+=h.count*t}return i!==void 0&&(o.gpuType=i),o}const w1=new Float64Array(1);new Int32Array(w1.buffer);let Ma=1234;const E1=()=>(Ma=Ma*16807%2147483647,Ma/2147483647);function T1(s){const e=new Float32Array(s*s);for(let t=0;t<e.length;t++)e[t]=E1();return e}function En(s,e=4,t=5,n=7){Ma=n*7919+13;const i=new Float32Array(s*s);let r=1,a=0;for(let o=0;o<t;o++){const c=e<<o,l=T1(c);for(let h=0;h<s;h++)for(let d=0;d<s;d++){const u=d/s*c,f=h/s*c,p=Math.floor(u),x=Math.floor(f),m=u-p,g=f-x,M=m*m*(3-2*m),w=g*g*(3-2*g),_=l[x%c*c+p%c],y=l[x%c*c+(p+1)%c],b=l[(x+1)%c*c+p%c],v=l[(x+1)%c*c+(p+1)%c];i[h*s+d]+=((_*(1-M)+y*M)*(1-w)+(b*(1-M)+v*M)*w)*r}a+=r,r*=.5}for(let o=0;o<i.length;o++)i[o]/=a;return i}const Ji=(s,e=s)=>{const t=document.createElement("canvas");return t.width=s,t.height=e,[t,t.getContext("2d")]};function on(s,e,t=1){const n=new Zi(s);return n.wrapS=n.wrapT=hr,n.repeat.set(t,t),n.anisotropy=8,n.colorSpace=e?Bt:ni,n}function ks(s,e,t){const[n,i]=Ji(e),r=i.createImageData(e,e);for(let a=0;a<e;a++)for(let o=0;o<e;o++){const c=s[a*e+(o-1+e)%e],l=s[a*e+(o+1)%e],h=s[(a-1+e)%e*e+o],d=s[(a+1)%e*e+o];let u=(c-l)*t,f=(h-d)*t,p=1;const x=Math.hypot(u,f,p);u/=x,f/=x,p/=x;const m=(a*e+o)*4;r.data[m]=(u*.5+.5)*255,r.data[m+1]=(f*.5+.5)*255,r.data[m+2]=(p*.5+.5)*255,r.data[m+3]=255}return i.putImageData(r,0,0),n}function Os(s,e,t){const[n,i]=Ji(s),r=i.createImageData(s,s);for(let a=0;a<s;a++)for(let o=0;o<s;o++){const c=a*s+o,[l,h,d]=e(o,a,t[c]);r.data[c*4]=l,r.data[c*4+1]=h,r.data[c*4+2]=d,r.data[c*4+3]=255}return i.putImageData(r,0,0),n}function yr(s,e){return Os(s,(t,n)=>{const i=Math.max(0,Math.min(255,e(t,n)*255));return[i,i,i]},new Float32Array(s*s))}const Zt=new Map;function Zh(s=[150,154,156]){const e="concrete"+s.join();if(Zt.has(e))return Zt.get(e);const t=256,n=En(t,4,5,3),i=En(t,32,2,9),r=En(t,2,4,21),a=new Float32Array(t*t);for(let h=0;h<t;h++)for(let d=0;d<t;d++){const u=h*t+d,f=d%128<2||h%64<2?-.5:0,p=(d%64-32)**2+(h%64-32)**2<6?-.4:0;a[u]=n[u]*.4+i[u]*.5+f+p}const o=Os(t,(h,d)=>{const u=d*t+h,f=r[Math.floor(d/4)*4*0+u]*(.6+.4*(d/t)),p=.78+n[u]*.3+i[u]*.12-f*.28-(a[u]<-.2?.18:0);return[s[0]*p,s[1]*p,s[2]*p]},n),c=yr(t,(h,d)=>.72+i[d*t+h]*.25-r[d*t+h]*.2),l={map:on(o,!0),normalMap:on(ks(a,t,2.2),!1),roughnessMap:on(c,!1)};return Zt.set(e,l),l}function A1(){if(Zt.has("wet"))return Zt.get("wet");const s=512,e=En(s,4,5,5),t=En(s,64,2,11),n=new Float32Array(s*s);for(let o=0;o<s;o++)for(let c=0;c<s;c++){const l=o*s+c,h=c%128<3||o%128<3?-.6:0;n[l]=t[l]*.6+e[l]*.3+h}const i=Os(s,(o,c)=>{const l=c*s+o,h=n[l]<-.2,d=.42+e[l]*.25+t[l]*.1;return h?[44,52,46]:[88*d*1.4,96*d*1.4,102*d*1.4]},e),r=yr(s,(o,c)=>{const l=c*s+o;return .82-t[l]*.15}),a={map:on(i,!0),normalMap:on(ks(n,s,1.1),!1),roughnessMap:on(r,!1)};return Zt.set("wet",a),a}function Ll(s=!1){const e="wood"+s;if(Zt.has(e))return Zt.get(e);const t=256,n=En(t,2,5,17),i=En(t,8,3,19),r=new Float32Array(t*t);for(let h=0;h<t;h++)for(let d=0;d<t;d++){const u=h*t+d,f=h%64<3?-.8:0;r[u]=Math.sin(d/t*40+n[u]*12)*.15+f+i[u]*.1}const a=s?[92,66,46]:[150,112,72],o=Os(t,(h,d)=>{const u=d*t+h,f=.75+Math.sin(h/t*40+n[u]*12)*.12+i[u]*.15+Math.floor(d/64)%2*.06-(d%64<3?.5:0);return[a[0]*f,a[1]*f,a[2]*f]},i),c=yr(t,(h,d)=>.66+i[d*t+h]*.2),l={map:on(o,!0),normalMap:on(ks(r,t,2),!1),roughnessMap:on(c,!1)};return Zt.set(e,l),l}function R1(s){const e="cont"+s.join();if(Zt.has(e))return Zt.get(e);const t=256,n=En(t,4,5,41),i=En(t,16,3,43),r=new Float32Array(t*t);for(let l=0;l<t;l++)for(let h=0;h<t;h++)r[l*t+h]=Math.abs(Math.sin(h/t*Math.PI*16))*.6+i[l*t+h]*.08;const a=Os(t,(l,h)=>{const d=h*t+l,u=n[d]*(.5+h/t*.7),f=u>.55,p=.8+r[d]*.25;return f?[120*p+30,62*p,34*p]:[s[0]*p,s[1]*p,s[2]*p]},i),o=yr(t,(l,h)=>n[h*t+l]>.55?.85:.45),c={map:on(a,!0),normalMap:on(ks(r,t,3),!1),roughnessMap:on(o,!1)};return Zt.set(e,c),c}function Jh(){if(Zt.has("grate"))return Zt.get("grate");const s=128,e=new Float32Array(s*s);for(let r=0;r<s;r++)for(let a=0;a<s;a++)e[r*s+a]=a%16<3||r%32<4?1:0;const t=Os(s,(r,a)=>e[a*s+r]?[156,160,162]:[58,64,68],e),n=yr(s,(r,a)=>e[a*s+r]?.4:.9),i={map:on(t,!0),normalMap:on(ks(e,s,3),!1),roughnessMap:on(n,!1)};return Zt.set("grate",i),i}function C1(){if(Zt.has("water"))return Zt.get("water").normalMap;const s=256,e=En(s,8,4,61),t=ks(e,s,5),n=on(t,!1);return Zt.set("water",{map:n,normalMap:n,roughnessMap:n}),n}function P1(s){const[e,t]=Ji(512);t.clearRect(0,0,512,512),t.strokeStyle="rgba(242,194,48,0.85)",t.lineWidth=18,t.strokeRect(20,20,472,472),t.save(),t.beginPath(),t.rect(20,20,472,472),t.clip(),t.lineWidth=10;for(let i=-512;i<1024;i+=56)t.beginPath(),t.moveTo(i,20),t.lineTo(i+120,120),t.stroke();t.restore(),t.fillStyle="rgba(242,194,48,0.92)",t.font="bold 300px Arial, sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText(s,256,300);const n=new Zi(e);return n.colorSpace=Bt,n.anisotropy=8,n.userData.own=!0,n}function Qh(s,e="#123f45",t="#f2c230"){const[n,i]=Ji(512,128);i.fillStyle=e,i.fillRect(0,0,512,128),i.strokeStyle=t,i.lineWidth=6,i.strokeRect(8,8,496,112),i.fillStyle=t,i.font="bold 54px Arial, sans-serif",i.textAlign="center",i.textBaseline="middle",i.fillText(s,256,68);const r=new Zi(n);return r.colorSpace=Bt,r.anisotropy=8,r.userData.own=!0,r}function ya(s="rgba(255,255,255,1)",e="rgba(255,255,255,0)"){const[t,n]=Ji(128),i=n.createRadialGradient(64,64,0,64,64,64);i.addColorStop(0,s),i.addColorStop(1,e),n.fillStyle=i,n.fillRect(0,0,128,128);const r=new Zi(t);return r.colorSpace=Bt,r}function eu(){const e=En(128,4,4,71),[t,n]=Ji(128),i=n.createImageData(128,128);for(let a=0;a<128;a++)for(let o=0;o<128;o++){const c=Math.hypot(o-64,a-64)/64,l=Math.max(0,1-c)**1.4*(.55+e[a*128+o]*.6),h=(a*128+o)*4;i.data[h]=i.data[h+1]=i.data[h+2]=225,i.data[h+3]=Math.min(255,l*255)}n.putImageData(i,0,0);const r=new Zi(t);return r.colorSpace=Bt,r}function tu(s){const[e,t]=Ji(64),n=t.createRadialGradient(32,32,0,32,32,30);s?(n.addColorStop(0,"rgba(20,20,22,1)"),n.addColorStop(.25,"rgba(160,160,165,0.9)"),n.addColorStop(.5,"rgba(60,60,64,0.5)"),n.addColorStop(1,"rgba(0,0,0,0)")):(n.addColorStop(0,"rgba(10,10,10,1)"),n.addColorStop(.2,"rgba(30,28,26,0.95)"),n.addColorStop(.55,"rgba(60,58,55,0.45)"),n.addColorStop(1,"rgba(0,0,0,0)")),t.fillStyle=n,t.fillRect(0,0,64,64);const i=new Zi(e);return i.colorSpace=Bt,i}const Js=new k;function An(s,e,t,n,i,r){const a=2*Math.PI*i/4,o=Math.max(r-2*i,0),c=Math.PI/4;Js.copy(e),Js[n]=0,Js.normalize();const l=.5*a/(a+o),h=1-Js.angleTo(s)/c;return Math.sign(Js[t])===1?h*l:o/(a+o)+l+l*(1-h)}class hc extends pi{constructor(e=1,t=1,n=1,i=2,r=.1){const a=i*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:i,radius:r},a===1)return;const o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;const c=new k,l=new k,h=new k(e,t,n).divideScalar(2).subScalar(r),d=this.attributes.position.array,u=this.attributes.normal.array,f=this.attributes.uv.array,p=d.length/6,x=new k,m=.5/a;for(let g=0,M=0;g<d.length;g+=3,M+=2)switch(c.fromArray(d,g),l.copy(c),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),d[g+0]=h.x*Math.sign(c.x)+l.x*r,d[g+1]=h.y*Math.sign(c.y)+l.y*r,d[g+2]=h.z*Math.sign(c.z)+l.z*r,u[g+0]=l.x,u[g+1]=l.y,u[g+2]=l.z,Math.floor(g/p)){case 0:x.set(1,0,0),f[M+0]=An(x,l,"z","y",r,n),f[M+1]=1-An(x,l,"y","z",r,t);break;case 1:x.set(-1,0,0),f[M+0]=1-An(x,l,"z","y",r,n),f[M+1]=1-An(x,l,"y","z",r,t);break;case 2:x.set(0,1,0),f[M+0]=1-An(x,l,"x","z",r,e),f[M+1]=An(x,l,"z","x",r,n);break;case 3:x.set(0,-1,0),f[M+0]=1-An(x,l,"x","z",r,e),f[M+1]=1-An(x,l,"z","x",r,n);break;case 4:x.set(0,0,1),f[M+0]=1-An(x,l,"x","y",r,e),f[M+1]=1-An(x,l,"y","x",r,t);break;case 5:x.set(0,0,-1),f[M+0]=An(x,l,"x","y",r,e),f[M+1]=1-An(x,l,"y","x",r,t);break}}static fromJSON(e){return new hc(e.width,e.height,e.depth,e.segments,e.radius)}}const nu={Einfach:"#9aa7ad",Solide:"#4fa3c7",Selten:"#7b6cf0",Edel:"#d34fd0",Legendär:"#f2c230"},iu={Einfach:"Plain",Solide:"Solid",Selten:"Rare",Edel:"Noble",Legendär:"Legendary"},Oa=[{id:1,name:"Treibholz",en:"Driftwood",tier:"Einfach",xp:0},{id:2,name:"Signalflagge",en:"Signal flag",tier:"Einfach",xp:0},{id:3,name:"Seekarte",en:"Sea chart",tier:"Solide",xp:300},{id:4,name:"Rostblüte",en:"Rust bloom",tier:"Solide",xp:600},{id:5,name:"Sturmwarnung",en:"Storm warning",tier:"Solide",xp:900},{id:6,name:"Delfter Kachel",en:"Delft tile",tier:"Selten",xp:1400},{id:7,name:"Perlmutt",en:"Mother of pearl",tier:"Selten",xp:2e3},{id:8,name:"Ölfilm",en:"Oil slick",tier:"Edel",xp:2800},{id:9,name:"Bernstein",en:"Amber",tier:"Edel",xp:3600},{id:10,name:"Teer und Gold",en:"Tar and gold",tier:"Edel",xp:4600},{id:11,name:"Quallenlicht",en:"Jellyfish glow",tier:"Legendär",xp:6e3,animated:!0},{id:12,name:"Nordlicht",en:"Northern lights",tier:"Legendär",xp:8e3,animated:!0}],wd=[{id:0,name:"Austernmesser",en:"Oyster knife",xp:0},{id:1,name:"Austernmesser – Messing",en:"Oyster knife – brass",xp:1500},{id:2,name:"Austernmesser – Nordlicht",en:"Oyster knife – aurora",xp:5e3}],Ed=[{id:0,name:"Arbeitshandschuh",en:"Work glove",xp:0},{id:1,name:"Lederhandschuh",en:"Leather glove",xp:1e3},{id:2,name:"Taucherhandschuh",en:"Diver glove",xp:3e3}],Sa=[];function Td(s){for(const e of Sa)e.kind===12&&e.mat.map&&(e.mat.map.offset.x=(s*.05+e.seed)%1,e.mat.emissiveIntensity=.7+Math.sin(s*1.3)*.25),e.kind===11&&(e.mat.emissiveIntensity=.6+Math.sin(s*2.4+e.seed*6)*.45)}const Io=new Map;function N1(s,e,t){const n=`${s}:${Math.round(e*10)}:${Math.round(t*8)}`;if(Io.has(n))return Io.get(n);const i=256,r=document.createElement("canvas");r.width=r.height=i;const a=r.getContext("2d"),o=En(i,4,4,100+s*3+Math.round(t*8)),c=En(i,8,3,200+Math.round(t*8)),l=a.createImageData(i,i);for(let d=0;d<i;d++)for(let u=0;u<i;u++){const f=d*i+u,p=u/i,x=d/i,m=o[f];let g=0,M=0,w=0;switch(s){case 1:{const y=Math.sin(p*60+m*14)*.5+.5;g=120+y*50,M=98+y*40,w=74+y*30;break}case 2:{const y=Math.floor((p+x)*6)%4;[g,M,w]=[[242,194,48],[26,64,140],[230,230,225],[190,40,34]][y];break}case 3:{const y=Math.abs(m*12%1-.5)<.05;[g,M,w]=y?[40,80,110]:[222,214,186],m<.42&&([g,M,w]=y?[20,60,90]:[150,196,210]);break}case 4:{[g,M,w]=m>.55?[168+m*60,72,34]:[60,66,70];break}case 5:{[g,M,w]=Math.floor(p*10+x*10)%2===0?[20,22,24]:[242,194,48];break}case 6:{const y=p*6%1-.5,b=x*6%1-.5,v=Math.hypot(y,b),S=Math.abs(Math.sin(Math.atan2(b,y)*4))*.3;[g,M,w]=v<.12+S*.3||Math.abs(y)>.47||Math.abs(b)>.47?[34,72,160]:[236,238,240];break}case 7:{const y=Math.sin(m*30+p*8)*.5+.5;g=210+y*40,M=205+Math.sin(m*20)*40,w=220+y*30;break}case 8:{const y=m*9+p*2;g=128+Math.sin(y)*120,M=128+Math.sin(y+2.1)*120,w=128+Math.sin(y+4.2)*120,g*=.55,M*=.55,w*=.6;break}case 9:{const y=m;g=230*(.6+y*.4),M=140*(.5+y*.5),w=30+y*20;break}case 10:{[g,M,w]=Math.abs(m*6%1-.5)<.06?[212,170,60]:[18,18,20];break}case 11:{const y=Math.max(0,Math.sin(m*18)-.6)*2.5;g=10+y*60,M=20+y*200,w=50+y*220;break}case 12:{const y=Math.sin(x*9+m*6);g=20+Math.max(0,y)*60,M=60+Math.max(0,y)*190,w=70+Math.max(0,-y)*150;break}}c[f]<e*.55&&(g=95+m*30,M=100+m*30,w=105+m*30);const _=f*4;l.data[_]=g,l.data[_+1]=M,l.data[_+2]=w,l.data[_+3]=255}a.putImageData(l,0,0);const h=new Zi(r);return h.colorSpace=Bt,h.wrapS=h.wrapT=hr,h.offset.set(t,t*.7),Io.set(n,h),h}function L1(s,e=.37,t=.18){const n=Oa.find(c=>c.id===s),i=N1(s,t,e%1),r=s===10||s===7||s===8?.7:.3,a=s===9?.15:s===8||s===7?.22:.5,o=new Ge({map:i,metalness:r,roughness:a});return s===9&&(o.transparent=!0,o.opacity=.92,o.emissive=new Ke(5908992),o.emissiveIntensity=.4),n!=null&&n.animated&&(o.emissive=new Ke(s===11?4245759:3211168),o.emissiveMap=i,o.emissiveIntensity=.8,Sa.push({mat:o,kind:s,seed:e%1}),Sa.length>60&&Sa.shift()),o}const Ad="nullpegel.profile.v1";function Ti(){try{const s=JSON.parse(localStorage.getItem(Ad)??"{}");return{xp:s.xp??0,equipped:s.equipped??{},knife:s.knife??0,glove:s.glove??0,seeds:s.seeds??{}}}catch{return{xp:0,equipped:{},knife:0,glove:0,seeds:{}}}}function Rd(s){try{localStorage.setItem(Ad,JSON.stringify(s))}catch{}}const W={steel:new Ge({color:2765368,metalness:.85,roughness:.38}),steelLight:new Ge({color:7042428,metalness:.9,roughness:.3}),brass:new Ge({color:13212218,metalness:1,roughness:.28}),rubber:new Ge({color:1382169,metalness:0,roughness:.92}),petrol:new Ge({color:1332572,metalness:.25,roughness:.55}),rust:new Ge({color:9058850,metalness:.3,roughness:.62}),sand:new Ge({color:11902578,metalness:.1,roughness:.8}),glass:new Ge({color:1714736,metalness:.2,roughness:.05,transparent:!0,opacity:.55}),lens:new Ge({color:4174016,metalness:.5,roughness:.05,emissive:667702,emissiveIntensity:.6}),eye:new Ge({color:727586,metalness:.9,roughness:.08,envMapIntensity:1.4}),wood:new Ge({roughness:.48,metalness:0}),glow:new Ge({color:16765803,emissive:16756782,emissiveIntensity:3})};let su=!1;function I1(){if(!su){const s=Ll(!0);W.wood.map=s.map,W.wood.normalMap=s.normalMap,W.wood.roughnessMap=s.roughnessMap,W.wood.needsUpdate=!0,su=!0}return W.wood}const re=(s,e,t,n,i=.006)=>new me(new hc(s,e,t,2,Math.min(i,s/2.2,e/2.2,t/2.2)),n),mt=(s,e,t,n=16,i=s)=>{const r=new gt(i,s,e,n);return r.rotateX(Math.PI/2),new me(r,t)},O=(s,e,t,n,i=0,r=0,a=0)=>(s.position.set(e,t,n),s.rotation.set(i,r,a),s),It=(s,e)=>(s.name=e,s),Qe=(s,e,t,n=[],i=.0035)=>{const r=Math.min(i,e/3),a=new Xi(s.map(([d,u])=>new ie(d,u)));for(const d of n)a.holes.push(new Tl(d.map(([u,f])=>new ie(u,f))));const o=new Mr(a,{depth:e-2*r,bevelEnabled:!0,bevelSize:r,bevelThickness:r,bevelOffset:-r,bevelSegments:3,curveSegments:4});o.translate(0,0,-(e-2*r)/2),o.rotateY(-Math.PI/2);const c=o.attributes.position,l=o.attributes.uv,h=t===W.wood?1.1:2.4;for(let d=0;d<c.count;d++)l.setXY(d,c.getZ(d)*h+.31,(c.getY(d)+c.getX(d))*h+.17);return new me(o,t)},Xt=(s,e,t,n)=>[[s+n/2,t-n/2],[e-n/2,t-n/2],[e,t],[e-n/2,t+n/2],[s+n/2,t+n/2],[s,t]];function Ya(s,e=0,t=1){const n=new ot;n.name=s;const i=e?L1(e,t):null,r=i??W.petrol,a=i??W.rust,o=I1(),c=(_,y=.05)=>n.add(O(It(new jt,"muzzle"),0,y,_)),l=(_,y=.06)=>n.add(O(It(new jt,"eject"),.03,y,_)),h=(_,y,b)=>{for(let v=0;v<6;v++)n.add(O(re(_+.0012,.022,.0022,W.rubber,5e-4),0,y-.017,b-.012-v*.0052));n.add(O(re(_*.62,.018,.002,W.steelLight,8e-4),0,y-.02,b)),n.add(O(mt(.0035,.004,W.brass,10),0,y-.021,b+.001));for(const v of[-1,1])n.add(O(re(.0055,.008,.007,W.rubber,.001),v*.0065,y+.003,b-.008)),n.add(O(new me(new xn(.0014,8,6),W.glow),v*.0065,y+.004,b-.004)),n.add(O(mt(.0028,.002,W.steelLight,8),v*(_/2-5e-4),y-.045,-.02,0,Math.PI/2));n.add(O(re(.006,.012,.007,W.steelLight,.002),0,y-.003,b+.003,-.5)),n.add(O(new me(new vn(.0165,.0024,8,20),W.steel),0,y-.071,-.028,0,Math.PI/2)),n.add(O(re(.003,.016,.004,W.steelLight,.001),0,y-.068,-.026,.3)),n.add(O(re(.0245,.012,.02,W.rubber,.005),0,y-.055,b+.002))},d=_=>{for(const y of[-1,1])_(y)},u=(_,y,b,v=.021)=>{n.add(O(re(v*.72,.006,y-_,W.steel,.001),0,b-.004,(_+y)/2));for(let S=_+.006;S<y-.004;S+=.0125)n.add(O(re(v,.005,.0068,W.steel,.001),0,b+5e-4,S))},f=(_,y=0)=>{n.add(O(Qe([[.03,.02],[.074,.02],[.081,.004],[.088,-.03],[.105,-.088],[.1,-.098],[.068,-.1],[.06,-.09],[.05,-.045],[.042,-.01]],.031,_,[],.008),0,0,y));for(let b=0;b<5;b++)d(v=>n.add(O(re(.002,.003,.024,W.rubber,8e-4),v*.0155,-.03-b*.011,y+.074+b*.0042,.1)))},p=(_=0,y=.012)=>{n.add(O(Qe([[-.035,0],[-.03,-.03],[-.02,-.036],[.03,-.036],[.05,-.02],[.056,-.022],[.034,-.042],[-.024,-.042],[-.036,-.033],[-.042,0]],.012,W.steel,[],.0015),0,y,_)),n.add(O(Qe([[.004,0],[.01,0],[.008,-.014],[0,-.025],[-.002,-.022],[.003,-.012]],.007,W.steelLight,[],.0012),0,y,_))},x=(_,y)=>d(b=>{for(const[v,S]of y)n.add(O(mt(.0042,.002,W.steelLight,14),b*(_/2+4e-4),S,v,0,Math.PI/2)),n.add(O(re(8e-4,.0012,.005,W.rubber,3e-4),b*(_/2+.0014),S,v,.6))}),m=(_,y,b,v,S=.02)=>{n.add(O(re(.002,S,v,W.rubber,8e-4),_/2+2e-4,b,y)),n.add(O(re(.0026,S*.5,v*.86,W.steelLight,.001),_/2,b+S*.12,y))},g=(_,y,b,v,S,I=W.steel)=>n.add(O(mt(_,b,I,24,y),0,v,S)),M=(_,y,b,v,S,I)=>{const C=b-y,D=new Ds([[v*1.12,0],[v*1.42,.004],[v*1.42,C*.2],[v,C*.3],[v,C*.72],[v*1.22,C*.8],[v*1.22,C-.004],[v*1.05,C]].map(([T,N])=>new ie(T,N)),32);D.rotateX(Math.PI/2),n.add(O(new me(D,W.steel),0,_,y)),g(v*1.25,v*1.25,.003,_,y+.006,W.lens),g(v*1.05,v*1.05,.002,_,b-.003,W.eye);for(const T of[b-.012,b-.018,b-.024])g(v*1.26,v*1.26,.003,_,T,W.rubber);const U=(y+b)/2;n.add(O(mt(v*.52,.016,W.steel,20),0,_+v+.006,U,Math.PI/2)),n.add(O(mt(v*.55,.004,W.brass,20),0,_+v+.013,U,Math.PI/2)),n.add(O(mt(v*.52,.016,W.steel,20),v+.006,_,U,0,Math.PI/2));for(const T of I)g(v+.0035,v+.0035,.014,_,T,W.brass),n.add(O(re(.018,_-v-S+.004,.014,W.brass,.002),0,(_-v+S)/2,T)),n.add(O(re(.026,.008,.02,W.steel,.002),0,S+.002,T))},w=(_,y)=>d(b=>{n.add(O(mt(.0055,.2,W.steel,12),b*.02,y-.012,_+.1,.08)),n.add(O(mt(.007,.03,W.rubber,12),b*.02,y-.02,_+.21,.08))});switch(s){case"moewe":{n.add(O(It(re(.026,.031,.2,W.steel,.005),"bolt"),0,.055,-.06)),n.add(O(re(.0245,.022,.17,r,.005),0,.028,-.05)),n.add(O(re(.025,.1,.038,W.rubber,.008),0,-.03,.02,-.25)),n.add(O(It(re(.024,.07,.03,W.steel),"mag"),0,-.07,.025,-.25)),n.add(O(re(.004,.008,.012,W.brass,.001),0,.074,-.15)),n.add(O(mt(.007,.02,W.steelLight),0,.055,-.165)),n.add(O(re(.006,.02,.03,W.steel),0,.003,-.02)),h(.026,.0705,.04),c(-.17,.055),l(-.04,.07);break}case"krabbe":{n.add(O(It(re(.029,.034,.17,W.steel,.006),"bolt"),0,.055,-.05)),n.add(O(re(.0285,.026,.16,a,.006),0,.026,-.045)),n.add(O(re(.028,.1,.045,W.rubber,.009),0,-.03,.02,-.2)),n.add(O(It(re(.03,.12,.034,W.steel),"mag"),0,-.095,.03,-.2)),n.add(O(re(.031,.034,.04,W.steelLight,.005),0,.055,-.155));for(let _=0;_<3;_++)n.add(O(re(.024,.004,.006,W.rubber,.001),0,.0715,-.145-_*.012));h(.029,.072,.035),c(-.18,.055),l(-.03,.07);break}case"anker":{n.add(O(mt(.012,.2,W.steel),0,.06,-.13)),n.add(O(re(.022,.03,.2,W.steel),0,.075,-.13)),n.add(O(It(mt(.032,.05,W.steelLight,7),"mag"),0,.05,-.01)),n.add(O(re(.034,.05,.09,W.steel),0,.045,.01)),n.add(O(re(.034,.11,.045,o),0,-.03,.05,-.35)),n.add(O(It(re(.008,.04,.012,W.brass),"bolt"),0,.085,.045,.5)),n.add(O(re(.02,.006,.006,W.brass),0,.103,.05)),n.add(O(re(.006,.014,.01,W.brass),0,.095,-.22)),c(-.235,.06),l(0,.06);break}case"stint":{n.add(Qe([[-.19,.03],[-.19,.074],[-.18,.08],[.07,.08],[.085,.066],[.088,.03],[.07,.014],[-.03,.014],[-.034,-.02],[-.085,-.014],[-.085,.022]],.036,r)),n.add(Qe([[-.35,.034],[-.35,.07],[-.19,.076],[-.19,.03]],.031,W.steel,[Xt(-.335,-.3,.054,.012),Xt(-.292,-.257,.054,.012),Xt(-.249,-.214,.054,.012)])),g(.0085,.0085,.2,.054,-.28,W.steelLight),g(.012,.0125,.03,.054,-.365),n.add(O(It(Qe([[-.02,0],[.018,0],[.024,-.165],[-.012,-.168]],.024,W.steel),"mag"),0,-.008,-.062)),f(W.rubber,-.008),p(-.004),m(.036,-.06,.058,.055),x(.036,[[.05,.03],[-.02,.026],[.06,.062]]),u(-.16,.04,.0865),n.add(O(It(re(.018,.009,.012,W.steelLight,.003),"bolt"),-.022,.066,-.11)),d(_=>{n.add(O(mt(.0042,.21,W.steelLight,12),_*.014,.05,.185))}),n.add(O(re(.036,.012,.012,W.steel,.003),0,.05,.092)),n.add(Qe([[.284,.066],[.297,.068],[.3,-.03],[.288,-.036]],.034,W.rubber)),n.add(O(re(.003,.016,.006,W.steel,.001),0,.097,-.15)),d(_=>n.add(O(re(.004,.014,.01,W.steel,.001),_*.007,.096,.025))),c(-.385,.054),l(-.04,.062);break}case"kescher":{n.add(Qe([[-.16,.022],[-.16,.084],[.03,.086],[.066,.076],[.078,.05],[.07,.018],[-.02,.012]],.037,W.steel)),g(.0125,.0115,.56,.07,-.43),g(.0115,.0115,.42,.041,-.36,W.steelLight),g(.0145,.0145,.018,.041,-.575),n.add(O(re(.012,.004,.52,W.steel,.001),0,.084,-.42));for(const y of[-.3,-.42,-.54])n.add(O(re(.018,.045,.012,W.steel,.004),0,.056,y));const _=It(new ot,"bolt");_.add(Qe([[-.09,-.012],[-.085,.016],[.08,.02],[.088,-.006],[.07,-.024],[-.075,-.022]],.044,o,[],.009));for(let y=0;y<9;y++)_.add(O(re(.0455,.022,.0035,W.rubber,.001),0,-.002,-.066+y*.0155));O(_,0,.041,-.33),n.add(_),n.add(Qe([[.06,.07],[.1,.062],[.135,.042],[.2,.05],[.37,.05],[.378,-.075],[.33,-.068],[.2,-.026],[.14,-.03],[.1,-.05],[.078,-.044],[.07,.016]],.034,o,[],.01)),n.add(Qe([[.37,.052],[.388,.05],[.394,-.076],[.376,-.078]],.036,W.rubber)),p(.004,.014),m(.037,-.055,.06,.07,.022),x(.037,[[.03,.03],[-.03,.026]]),n.add(O(It(re(.018,.006,.05,W.brass,.002),"mag"),0,.014,-.06));for(let y=0;y<4;y++)n.add(O(mt(.0085,.038,a,16),-.0275,.05,-.1+y*.022,Math.PI/2)),n.add(O(mt(.0088,.01,W.brass,16),-.0275,.028,-.1+y*.022,Math.PI/2));n.add(O(re(.006,.02,.09,W.rubber,.002),-.0205,.046,-.067)),n.add(O(new me(new xn(.0035,12,8),W.brass),0,.09,-.69)),c(-.72,.07),l(-.03,.065);break}case"lotse":{n.add(Qe([[-.19,.05],[-.19,.082],[.07,.082],[.088,.072],[.088,.05]],.034,r)),n.add(Qe([[-.13,.052],[.09,.052],[.094,.03],[.07,.014],[-.03,.012],[-.044,-.024],[-.118,-.016],[-.12,.03]],.031,r)),n.add(Qe([[-.5,.036],[-.5,.078],[-.19,.082],[-.19,.03],[-.44,.03]],.037,r,[Xt(-.475,-.415,.057,.014),Xt(-.4,-.34,.057,.014),Xt(-.325,-.265,.057,.014)])),g(.0095,.0095,.46,.057,-.41,W.steelLight),g(.0135,.0135,.055,.057,-.65);for(let _=0;_<3;_++)n.add(O(re(.0285,.0055,.007,W.rubber,.001),0,.06,-.635-_*.013));u(-.49,.07,.0885),n.add(O(It(Qe([[-.026,0],[.026,0],[.012,-.09],[-.002,-.17],[-.056,-.162],[-.04,-.08]],.023,W.steel,[Xt(-.03,.004,-.06,.006),Xt(-.034,0,-.078,.006),Xt(-.04,-.006,-.096,.006)],.002),"mag"),0,-.012,-.08)),f(W.rubber,.004),p(.002,.014),m(.034,-.065,.066,.062,.017),x(.031,[[.07,.034],[-.022,.03],[.034,.034]]),d(_=>n.add(O(re(.0025,.0045,.018,W.brass,.001),_*.0165,.033,.05,.35))),g(.0125,.0125,.14,.06,.155,W.steelLight),n.add(Qe([[.15,.08],[.33,.082],[.338,.07],[.338,-.04],[.318,-.044],[.25,.026],[.16,.036]],.031,r,[[[.225,.045],[.3,.028],[.314,.02],[.314,.05],[.3,.056],[.235,.056]]],.006)),n.add(Qe([[.336,.083],[.35,.08],[.352,-.042],[.336,-.046]],.033,W.rubber)),n.add(O(Qe([[-.03,0],[.026,0],[.024,.01],[-.004,.012],[-.012,.016],[-.03,.016]],.026,W.steel,[],.002),0,.09,-.03)),d(_=>n.add(O(re(.0022,.03,.012,W.steel,.001),_*.0135,.12,-.05))),n.add(O(re(.029,.0022,.012,W.steel,.001),0,.1355,-.05)),n.add(O(re(.026,.028,.0012,W.glass,4e-4),0,.12,-.051)),n.add(O(mt(.005,.006,W.brass,16),.0145,.098,-.02,0,Math.PI/2)),n.add(O(It(re(.03,.007,.014,W.steelLight,.002),"bolt"),0,.078,.085)),c(-.69,.057),l(-.04,.068);break}case"brecher":{n.add(Qe([[-.2,.026],[-.2,.062],[.085,.062],[.096,.05],[.092,.02],[.07,.01],[-.12,.01]],.034,W.steel)),n.add(Qe([[-.17,.058],[-.165,.082],[-.14,.088],[.05,.088],[.076,.078],[.086,.058]],.032,W.steel,[],.009));for(let v=0;v<5;v++)n.add(O(re(.0335,.012,.004,W.steel,.0015),0,.077,-.02+v*.018));n.add(Qe([[-.4,.03],[-.4,.056],[-.2,.06],[-.2,.018],[-.25,.012],[-.37,.018]],.042,o,[],.011)),n.add(Qe([[-.385,.062],[-.38,.086],[-.21,.09],[-.2,.064]],.034,o,[Xt(-.36,-.32,.075,.007),Xt(-.31,-.27,.075,.007),Xt(-.26,-.22,.075,.007)],.008)),g(.0095,.0095,.3,.048,-.53,W.steelLight),g(.0075,.0075,.16,.078,-.45),n.add(Qe([[-.545,.04],[-.53,.088],[-.515,.09],[-.51,.04]],.02,W.steel)),g(.014,.0145,.06,.048,-.69);for(let v=0;v<2;v++)n.add(O(re(.031,.01,.01,W.rubber,.001),0,.052,-.68-v*.02));const _=It(new ot,"mag"),y=[],b=[];for(let v=0;v<=10;v++){const S=v/10*.95;y.push([-.03-.2*(1-Math.cos(S)),-.2*Math.sin(S)]),b.push([.025-.255*(1-Math.cos(S))+.008*v/10,-.245*Math.sin(S)])}_.add(Qe([...y,...b.reverse()],.024,a));for(let v=1;v<6;v++){const S=v/6*.95;d(I=>_.add(O(re(.0025,.004,.044,W.steel,.001),I*.012,-.222*Math.sin(S),-.003-.227*(1-Math.cos(S)),S)))}O(_,0,.004,-.075),n.add(_),f(o,.006),p(.002,.012),m(.034,-.06,.068,.075,.018),x(.034,[[.07,.03],[-.02,.026],[.03,.026],[-.17,.04]]),n.add(O(Qe([[-.05,0],[.05,-.006],[.052,-.014],[-.048,-.006]],.003,W.steelLight,[],8e-4),.0185,.05,.02)),n.add(Qe([[.09,.056],[.12,.052],[.34,.036],[.345,-.078],[.32,-.074],[.17,-.004],[.092,.012]],.032,o,[],.01)),n.add(Qe([[.337,.038],[.353,.035],[.356,-.078],[.34,-.081]],.034,W.steel)),n.add(O(It(re(.022,.01,.012,W.steelLight,.003),"bolt"),.024,.07,-.035)),n.add(O(re(.003,.026,.006,W.steel,.001),0,.1,-.528)),d(v=>n.add(O(re(.003,.02,.012,W.steel,.001),v*.0075,.1,-.528))),n.add(O(Qe([[-.03,0],[.02,0],[.022,.012],[.014,.012],[-.03,.003]],.016,W.steel,[],.0015),0,.088,-.18)),c(-.72,.048),l(-.04,.07);break}case"dorn":{n.add(Qe([[-.44,.03],[-.43,.052],[.05,.056],[.085,.05],[.105,.03],[.16,.05],[.36,.054],[.366,-.07],[.34,-.066],[.24,-.032],[.17,-.05],[.125,-.1],[.092,-.1],[.07,-.04],[.055,.01],[-.12,.004],[-.36,.014]],.036,o,[[[.108,.006],[.14,.016],[.17,.012],[.176,-.008],[.15,-.03],[.124,-.034],[.108,-.016]]],.01)),n.add(Qe([[.36,.055],[.376,.052],[.381,-.072],[.363,-.074]],.037,W.rubber)),n.add(Qe([[-.16,.05],[-.16,.078],[.05,.078],[.076,.068],[.08,.05]],.027,W.steel)),g(.0125,.0095,.6,.066,-.46),g(.0125,.0125,.03,.066,-.75,W.brass),u(-.15,.05,.083,.018),M(.118,-.2,.055,.0135,.086,[-.11,-.01]);const _=It(new ot,"bolt");_.add(O(mt(.0075,.06,W.steelLight,18),0,0,0)),_.add(O(mt(.004,.04,W.steelLight,12),.022,-.012,.018,0,Math.PI/2,0)),_.add(O(new me(new xn(.0085,18,12),W.steelLight),.043,-.012,.018)),O(_,0,.066,.07),n.add(_),p(.02,.008),m(.027,-.05,.068,.075,.013),n.add(O(It(Qe([[-.035,0],[.03,0],[.028,-.045],[-.032,-.04]],.022,W.steel),"mag"),0,.006,-.055)),c(-.77,.066),l(-.03,.075);break}case"leuchtturm":{n.add(Qe([[-.25,.024],[-.25,.066],[.06,.07],[.1,.056],[.106,.026],[.07,.008],[-.03,.006],[-.04,-.012],[-.13,-.012],[-.14,.012]],.044,r)),n.add(Qe([[-.5,.028],[-.5,.05],[-.25,.062],[-.25,.018],[-.46,.016]],.042,r,[Xt(-.47,-.41,.036,.012),Xt(-.395,-.335,.037,.012),Xt(-.32,-.26,.039,.012)])),n.add(Qe([[-.22,.066],[-.22,.092],[.06,.092],[.086,.08],[.09,.064]],.033,W.steel)),g(.0165,.013,.68,.078,-.55);for(let y=0;y<6;y++){const b=y/6*Math.PI*2;n.add(O(re(.004,.004,.36,W.rubber,.0015),Math.cos(b)*.014,.078+Math.sin(b)*.014,-.6))}n.add(Qe([[-1.01,.056],[-1.02,.078],[-1.01,.1],[-.89,.096],[-.88,.078],[-.89,.06]],.036,W.steelLight,[Xt(-.995,-.96,.078,.02),Xt(-.945,-.91,.078,.02)])),u(-.21,.06,.0975),M(.146,-.28,.055,.0175,.101,[-.16,-.03]),n.add(Qe([[.1,.06],[.35,.064],[.362,.054],[.362,-.078],[.334,-.082],[.27,-.03],[.15,0],[.1,.016]],.034,r,[[[.15,.036],[.25,.018],[.325,-.03],[.338,-.024],[.338,.036],[.33,.042]]],.006)),n.add(O(re(.034,.016,.13,W.rubber,.007),0,.074,.25)),n.add(Qe([[.36,.066],[.38,.062],[.384,-.08],[.36,-.084]],.038,W.rubber)),f(W.rubber,.01),p(.006,.01),m(.033,-.07,.08,.09,.016),x(.044,[[.075,.034],[-.02,.03],[-.2,.04],[-.12,.012]]),n.add(O(It(Qe([[-.042,0],[.036,0],[.032,-.085],[-.046,-.078]],.03,W.steel,[Xt(-.032,.02,-.03,.006),Xt(-.034,.018,-.048,.006)],.002),"mag"),0,-.008,-.085));const _=It(new ot,"bolt");_.add(mt(.0095,.06,W.steelLight,20)),_.add(O(mt(.005,.045,W.steelLight,14),.026,-.014,.018,0,Math.PI/2)),_.add(O(new me(new xn(.011,18,12),W.brass),.052,-.014,.018)),O(_,0,.078,.085),n.add(_),w(-.47,.012),c(-1.03,.078),l(-.03,.085);break}case"walross":{n.add(Qe([[-.24,.012],[-.24,.07],[.09,.07],[.104,.054],[.1,.012],[.07,0],[-.2,0]],.05,W.steel)),n.add(Qe([[-.2,.066],[-.19,.092],[.04,.096],[.084,.084],[.094,.066]],.044,a,[],.007)),g(.013,.013,.56,.056,-.5);for(let y=0;y<12;y++)g(.0245,.0245,.0055,.056,-.26-y*.022,W.steelLight);g(.022,.0165,.07,.056,-.79);for(let y=0;y<3;y++)n.add(O(re(.046,.008,.008,W.rubber,.001),0,.06,-.77-y*.016));g(.0075,.0075,.3,.022,-.39),d(y=>n.add(O(re(.006,.04,.008,W.steel,.002),.012,.115,-.17+y*.045,0,0,-.35))),n.add(O(mt(.0095,.11,W.rubber,20),.02,.137,-.17));const _=It(new ot,"mag");_.add(Qe([[-.075,0],[.055,0],[.06,-.02],[.05,-.125],[-.07,-.125],[-.08,-.02]],.07,a,[],.008)),_.add(O(re(.072,.012,.09,W.steel,.003),0,-.045,-.01)),_.add(O(re(.072,.012,.09,W.steel,.003),0,-.085,-.01)),O(_,-.012,0,-.09),n.add(_);for(let y=0;y<6;y++)n.add(O(mt(.0048,.044,W.brass,12),-.03-Math.sin(y*.3)*.012,.062-y*.0115,-.075));n.add(O(re(.012,.006,.07,W.steel,.002),-.03,.074,-.075)),f(W.rubber,.012),p(.008,.002),x(.05,[[.08,.03],[-.02,.012],[-.21,.02],[-.21,.056],[.04,.056],[-.12,.056]]),m(.05,-.05,.045,.07,.018),n.add(Qe([[.1,.062],[.17,.062],[.33,.056],[.338,-.066],[.31,-.066],[.22,-.006],[.102,.014]],.036,a,[[[.22,.034],[.3,.004],[.316,.01],[.314,.034],[.3,.04]]],.009)),n.add(Qe([[.331,.058],[.35,.054],[.354,-.066],[.334,-.07]],.04,W.rubber)),n.add(O(It(re(.024,.012,.014,W.brass,.003),"bolt"),.032,.058,-.02)),n.add(O(re(.003,.02,.006,W.steel,.001),0,.09,-.52)),d(y=>n.add(O(re(.004,.012,.01,W.steel,.001),y*.007,.103,.03))),w(-.52,.03),c(-.83,.056),l(-.04,.045);break}case"messer":{const _=new Xi;_.moveTo(0,-.018),_.lineTo(.12,-.012),_.quadraticCurveTo(.16,0,.13,.016),_.lineTo(0,.02),_.lineTo(0,-.018);const y=new Mr(_,{depth:.004,bevelEnabled:!0,bevelSize:.002,bevelThickness:.0015,bevelSegments:1});y.rotateY(Math.PI/2),y.translate(-.002,0,0),n.add(O(new me(y,i??W.steelLight),0,0,-.03)),n.add(O(re(.03,.05,.012,W.brass),0,0,-.025)),n.add(O(re(.026,.034,.11,o,.01),0,0,.035)),n.add(O(re(.028,.036,.012,W.brass),0,0,.095)),c(-.16,0);break}}return n.traverse(_=>{_.isMesh&&(_.castShadow=!0)}),n}function Ba(s){const e={nebel:14212576,blitz:15909424,spreng:12728874,brand:14710816,koeder:3112912}[s],t=new Ge({color:e,roughness:.5,metalness:.15}),n=new ot,i=[new ie(0,-.05),new ie(.035,-.045),new ie(.042,-.01),new ie(.03,.03),new ie(.012,.05),new ie(0,.052)];return n.add(new me(new Ds(i,14),t)),n.add(O(mt(.043,.008,W.rubber,14),0,-.012,0,Math.PI/2)),n.add(O(re(.008,.03,.008,W.steelLight),0,.065,0)),n.add(O(new me(new vn(.012,.003,6,12),W.brass),0,.085,0)),n.traverse(r=>{r.isMesh&&(r.castShadow=!0)}),n}function ba(){const s=new ot;s.add(O(re(.32,.05,.2,W.brass,.015),0,.025,0)),s.add(O(re(.32,.04,.2,W.brass,.015),0,.3,0));for(const[t,n]of[[-.14,-.08],[.14,-.08],[-.14,.08],[.14,.08]])s.add(O(new me(new gt(.012,.012,.26,8),W.brass),t,.165,n));s.add(O(new me(new gt(.06,.06,.24,18,1,!0),W.glass),0,.165,0));const e=It(new me(new xn(.035,16,12),new Ge({color:10479871,emissive:4180223,emissiveIntensity:2.5})),"core");O(e,0,.165,0),s.add(e);for(let t=0;t<3;t++)s.add(O(new me(new vn(.068,.006,6,20),W.brass),0,.09+t*.075,0,Math.PI/2));return s.add(O(re(.06,.03,.03,W.rubber),.12,.33,0)),s.add(O(new me(new xn(.01,8,6),new Ge({color:16728096,emissive:16719888,emissiveIntensity:3})),.12,.35,0)),s.traverse(t=>{t.isMesh&&(t.castShadow=!0)}),s}function Cn(s,e=!1){const t=new Map,n=[],i=(r,a)=>{for(const o of r.children){o.updateMatrix();const c=a.clone().multiply(o.matrix),l=o;if(l.isMesh&&!l.name){const h=l.geometry.index?l.geometry.toNonIndexed():l.geometry.clone();for(const u of Object.keys(h.attributes))u!=="position"&&u!=="normal"&&u!=="uv"&&h.deleteAttribute(u);h.applyMatrix4(c);const d=t.get(l.material)??[];d.push(h),t.set(l.material,d),n.push(l)}e&&o.children.length&&i(o,c)}};i(s,new bt);for(const r of n)r.removeFromParent();for(const[r,a]of t){const o=new me(Si(a),r);o.castShadow=o.receiveShadow=!0,s.add(o)}return s}const D1=["hips","torso","head","armL0","armL1","armR0","armR1","legL0","legL1","legR0","legR1","hand"],ru=new Map;function Il(s,e=0){const t=`${s}${e}`;let n=ru.get(t);n||(n=U1(s,e),ru.set(t,n));const i=n.root.clone(!0),r=Object.fromEntries(D1.map(a=>[a,i.getObjectByName(a)]));return{root:i,hips:r.hips,torso:r.torso,head:r.head,armL:[r.armL0,r.armL1],armR:[r.armR0,r.armR1],legL:[r.legL0,r.legL1],legR:[r.legR0,r.legR1],hand:r.hand,mats:n.mats}}function U1(s,e){const t=s===0,n=(S,I,C=0)=>new Ge({color:S,roughness:I,metalness:C}),i=n(t?e?1731187:1134680:e?10240809:11553324,t?.38:.85,.05),r=n(t?15909424:15260080,.5);r.emissive.setHex(t?3811840:2234896),r.emissiveIntensity=.6;const a=n(t?2241082:7693902,.82),o=n(t?1581350:4865840,.78),c=n(t?2371896:6115392,.85),l=n(e?9067068:13210740,.62),h=n(1513755,.7),d=n(2369579,.8),u=n(t?1000267:5909018,.32,.25),f=(S,I=0,C=0,D=0)=>{const U=new ot;return U.name=S,U.position.set(I,C,D),U},p=(S,I,C,D,U,T=1,N=1,F=18)=>{const H=new gt(I,S,D-C,F,1);return H.scale(T,1,N),O(new me(H,U),0,(C+D)/2,0)},x=(S,I,C,D,U,T=1,N=1,F=1)=>{const H=new xn(S,18,14);return H.scale(T,N,F),O(new me(H,I),C,D,U)},m=(S,I,C=1,D=1,U=24)=>{const T=new Ds(new sc(S.map(([N,F])=>new ie(N,F))).getPoints(S.length*4),U);return T.scale(C,1,D),new me(T,I)},g=new ot,M=f("hips",0,.95),w=f("torso",0,.06),_=f("head",0,.58);g.add(M),M.add(w),w.add(_),M.add(m([[.02,-.14],[.13,-.11],[.165,0],[.155,.09]],a,1.08,.78)),M.add(p(.165,.165,.045,.095,h,1.08,.8)),M.add(O(re(.06,.045,.02,W.brass,.008),0,.07,-.135)),M.add(O(re(.05,.15,.09,h,.015),.195,-.06,0)),M.add(O(re(.07,.09,.05,c,.015),-.17,.03,-.06)),M.add(O(re(.1,.09,.05,c,.015),.05,.03,.15)),w.add(m([[.15,0],[.152,.08],[.175,.22],[.198,.36],[.185,.45],[.12,.515],[.062,.54]],i,1.06,.74)),w.add(p(.07,.058,.5,.6,t?i:r,1,1));for(const S of[-1,1])w.add(x(.082,i,S*.205,.445,0,1,.95,.95));w.add(O(re(.3,.33,.06,o,.025),0,.29,-.135)),w.add(O(re(.3,.36,.05,o,.025),0,.29,.135));for(const S of[-1,1])w.add(O(re(.055,.03,.26,o,.012),S*.105,.475,0)),w.add(O(re(.03,.12,.24,o,.012),S*.185,.2,0));for(let S=-1;S<=1;S++)w.add(O(re(.08,.12,.045,c,.012),S*.092,.19,-.18));if(w.add(O(re(.1,.05,.03,c,.01),-.07,.36,-.172)),w.add(O(re(.045,.1,.035,h,.01),.1,.38,-.172)),w.add(O(mt(.005,.12,h,6),.115,.48,-.17,Math.PI/2)),t){for(const S of[.13,.415])w.add(p(S>.3?.202:.17,S>.3?.2:.176,S-.018,S+.018,r,1.06,.76));w.add(O(re(.17,.045,.012,r,.004),0,.41,.163)),w.add(O(re(.26,.24,.09,u,.04),0,.24,.2)),w.add(O(mt(.012,.1,W.steelLight,8),.09,.42,.2,Math.PI/2))}else{for(const S of[-1,1]){const I=new me(new pr(.062,.28,6,14),S>0?u:W.steelLight);w.add(O(I,S*.072,.28,.215)),w.add(O(mt(.02,.05,W.brass,10),S*.072,.5,.215,Math.PI/2))}for(const S of[.2,.36])w.add(O(re(.29,.025,.14,h,.01),0,S,.2));w.add(O(new me(new vn(.085,.035,10,20),r),0,.545,-.005,Math.PI/2-.15))}_.add(x(.1,l,0,.125,-.005,.86,1.14,1)),_.add(x(.06,l,0,.055,-.035,.95,.75,.95)),_.add(O(re(.022,.036,.03,l,.01),0,.115,-.105));for(const S of[-1,1])_.add(x(.022,l,S*.09,.115,.005,.5,1.2,.8));if(t){_.add(m([[.128,.115],[.13,.15],[.122,.2],[.09,.248],[.045,.268],[.001,.272]],u,.95,1.1)),_.add(p(.146,.13,.112,.126,u,.96,1.16)),_.add(p(.131,.131,.132,.15,r,.955,1.105));const S=new me(new gt(.118,.112,.07,20,1,!0,Math.PI*.62,Math.PI*.76),new Ge({color:1320235,roughness:.06,metalness:.75,side:rn}));_.add(O(S,0,.115,0)),_.add(O(re(.04,.03,.03,h,.008),0,.2,-.13)),_.add(O(mt(.012,.01,W.lens,12),0,.2,-.148));for(const I of[-1,1])_.add(O(re(.008,.11,.014,h,.003),I*.09,.065,-.015,.25))}else{_.add(x(.13,i,0,.14,.028,.93,1.12,.95)),_.add(O(new me(new vn(.095,.024,10,24),i),0,.13,-.062,.08)),_.add(O(re(.15,.052,.035,h,.018),0,.142,-.098));for(const S of[-1,1])_.add(O(mt(.024,.014,W.lens,16),S*.036,.142,-.118)),_.add(O(mt(.025,.04,o,14),S*.05,.05,-.115,0,S*-.5)),_.add(O(mt(.02,.006,W.steelLight,14),S*.06,.05,-.136,0,S*-.5));_.add(x(.052,o,0,.066,-.085,1,.9,.9))}const y=(S,I)=>{const C=f(I+"0",S*.235,.46),D=f(I+"1",0,-.28);w.add(C),C.add(D),C.add(p(.05,.066,-.29,.01,i)),C.add(x(.052,i,0,-.285,0)),C.add(O(re(.075,.09,.045,o,.02),0,-.285,.035)),C.add(O(re(.02,.075,.075,r,.008),S*.055,-.1,0)),D.add(p(.036,.05,-.235,0,i)),D.add(p(.043,.043,-.245,-.205,t?r:c)),D.add(O(re(.05,.085,.075,d,.02),0,-.285,0));for(let U=0;U<4;U++)D.add(O(re(.017,.06,.017,d,.007),-S*.008,-.34,-.028+U*.0185,0,0,-S*.35));return D.add(O(re(.018,.055,.02,d,.008),-S*.02,-.3,-.045,-.5)),D};y(-1,"armL");const b=f("hand",0,-.31,-.02);y(1,"armR").add(b);for(const[S,I]of[[1,"legR"],[-1,"legL"]]){const C=f(I+"0",S*.098,-.05),D=f(I+"1",0,-.43);M.add(C),C.add(D),C.add(p(.062,.088,-.43,.02,a,1,1.02)),C.add(x(.063,a,0,-.43,0)),C.add(O(re(.035,.13,.1,c,.014),S*.085,-.2,0)),C.add(p(.083,.083,-.17,-.145,h)),D.add(O(re(.1,.12,.04,o,.02),0,-.01,-.058)),D.add(p(.045,.064,-.38,0,a,1,1.05)),D.add(p(.056,.056,-.4,-.27,h,1,1.08)),D.add(O(re(.098,.075,.25,h,.03),0,-.435,-.05)),D.add(O(re(.104,.024,.262,d,.01),0,-.468,-.05)),t&&D.add(p(.058,.057,-.26,-.235,r,1,1.05))}const v=[];return g.traverse(S=>{S.isGroup&&v.push(S)}),v.forEach(S=>Cn(S)),{root:g,mats:[i,r,a]}}function au(s,e=0){const t=new Ge({color:s===0?1002066:11028010,roughness:s===0?.4:.85}),n=new Ge({color:[1776927,13208110,2969404][e]??1776927,roughness:e===1?.7:.55,metalness:e===2?.2:0}),i=new Ge({color:s===0?15909424:15260080,roughness:.5}),r=new Ge({color:2830645,roughness:.6}),a=o=>{const c=new ot,l=new ot,h=new Ds([[.03,0],[.0335,.03],[.0325,.07],[.036,.1],[.0355,.15],[.041,.19],[.042,.26],[.047,.4]].map(([u,f])=>new ie(u,f)),20);h.rotateX(Math.PI/2),c.add(O(new me(h,t),0,0,.03)),c.add(O(mt(.0355,.03,i,20),0,0,.055)),c.add(O(mt(.031,.045,n,18),0,0,.02)),c.add(O(re(.04,.012,.03,r,.004),0,.03,.02)),c.add(l),l.add(O(re(.066,.036,.084,n,.016),0,0,-.03)),l.add(O(re(.05,.01,.04,r,.004),0,.019,-.035));for(let u=0;u<4;u++){const f=(u-1.5)*.0165,p=[.03,.034,.032,.026][u];for(const[x,m,g]of[[.002,-.082,-.35],[-.018,-.106,-1.2]]){const M=new pr(.0078,p-.008,5,10);M.rotateX(Math.PI/2),l.add(O(new me(M,n),f,x,m,g))}l.add(O(re(.012,.007,.014,r,.003),f,.012,-.07))}const d=new pr(.0095,.036,5,10);return d.rotateX(Math.PI/2),l.add(O(new me(d,n),o*-.036,.004,-.045,-.1,o*.45)),Cn(c,!0),c.traverse(u=>{u.castShadow=!1}),c};return{left:a(-1),right:a(1)}}function z1(s){const e=new Ge({color:s,roughness:.55,metalness:.4}),t=new ot;t.add(O(new me(new gt(.38,.38,1.05,20),e),0,.525,0));for(const n of[.25,.8])t.add(O(new me(new vn(.385,.018,6,24),e),0,n,0,Math.PI/2));return t.add(O(new me(new gt(.05,.05,.03,10),W.steelLight),.2,1.06,0)),t.traverse(n=>{n.isMesh&&(n.castShadow=!0,n.receiveShadow=!0)}),t}function F1(){const s=new ot,e=new Ge({color:2304043,roughness:.6,metalness:.6});return s.add(O(new me(new gt(.16,.2,.55,14),e),0,.275,0)),s.add(O(new me(new gt(.24,.18,.1,14),e),0,.58,0)),s.traverse(t=>{t.castShadow=!0}),s}function k1(){const s=new ot;s.add(O(re(.08,.5,.08,W.steel),0,0,0)),s.add(O(re(.06,.06,.5,W.steel),0,.22,-.25));const e=new me(new Wa(.22,.18,16,1,!0),new Ge({color:1002066,side:rn,roughness:.5,metalness:.4}));return O(e,0,.12,-.5),s.add(e),s.add(O(new me(new xn(.07,12,8),W.glow),0,.06,-.5)),s}function O1(){const s=new ot,e=new Ge({color:1928051,roughness:.45,metalness:.5});s.add(O(re(1.9,.3,1.9,W.steel,.04),0,.15,0)),s.add(O(new me(new gt(.7,.8,1.5,24),e),0,1,0)),s.add(O(new me(new vn(.72,.06,8,28),W.brass),0,1.6,0,Math.PI/2)),s.add(O(new me(new gt(.3,.3,.5,16),W.steel),0,1.95,0));const t=new me(new vn(.42,.04,8,24),W.brass);return t.name="wheel",O(t,.85,1.2,0,0,Math.PI/2),s.add(t),s.add(O(mt(.18,1.2,e),-.9,.7,0,0,Math.PI/2)),s.traverse(n=>{n.isMesh&&(n.castShadow=!0,n.receiveShadow=!0)}),s}function B1(){const s=new ot,e=new Ge({color:9057314,roughness:.6}),t=new Ge({color:14998984,roughness:.7}),n=new Xi;n.moveTo(-1.2,0),n.lineTo(1.2,0),n.lineTo(1.5,.7),n.lineTo(-1.5,.7),n.lineTo(-1.2,0);const i=new Mr(n,{depth:5.5,bevelEnabled:!0,bevelSize:.15,bevelThickness:.3,bevelSegments:2});return i.translate(0,0,-2.75),s.add(new me(i,e)),s.add(O(re(1.8,1.1,1.6,t,.08),0,1.25,.6)),s.add(O(re(1.6,.35,1.4,W.glass,.05),0,1.55,.6)),s.add(O(mt(.05,2.2,W.steel),0,2.2,-.6,Math.PI/2)),s.traverse(r=>{r.isMesh&&(r.castShadow=!0,r.receiveShadow=!0)}),s}function Do(){const s=new ot,e=new Ge({color:14262814,roughness:.5,metalness:.4});for(let n=0;n<8;n++){for(const[i,r]of[[-1,-1],[1,-1],[-1,1],[1,1]])s.add(O(re(.16,2.1,.16,e,.02),i,1.05+n*2,r));s.add(O(re(2.1,.1,.1,e),0,n*2+2,-1)),s.add(O(re(2.1,.1,.1,e),0,n*2+2,1)),s.add(O(re(.1,.1,2.1,e),-1,n*2+2,0)),s.add(O(re(.1,.1,2.1,e),1,n*2+2,0)),s.add(O(re(.08,2.8,.08,e),0,n*2+1,-1,0,0,.75))}s.add(O(re(2.6,2,2.6,new Ge({color:2371642,roughness:.5,metalness:.5}),.1),0,17,0));const t=new ot;return t.name="jib",t.position.set(0,18.2,0),s.add(t),t.add(O(re(.9,.9,22,e,.05),0,0,-8)),t.add(O(re(1.4,1.6,4,W.steel,.05),0,-.2,4.5)),t.add(O(new me(new gt(.03,.03,9,6),W.steel),0,-4.5,-15)),t.add(O(re(.8,.5,.5,e),0,-9,-15)),s.traverse(n=>{n.isMesh&&(n.castShadow=!0)}),s}function G1(){const s=new ot,e=new Ge({color:11022378,roughness:.6}),t=new Ge({color:15262938,roughness:.6});for(let i=0;i<6;i++)s.add(O(new me(new gt(2.4-i*.22,2.6-i*.22,3.4,24),i%2?t:e),0,1.7+i*3.4,0));s.add(O(new me(new gt(1.4,1.4,2.2,16),W.glass),0,21.4,0));const n=It(new me(new xn(.8,14,10),W.glow),"beacon");return O(n,0,21.4,0),s.add(n),s.add(O(new me(new Wa(1.7,1.6,16),e),0,23.3,0)),s}function H1(){const s=new ot,e=new Ge({color:14672870,roughness:.5});s.add(O(new me(new gt(.9,1.6,60,14),e),0,30,0)),s.add(O(re(2,2,5,e,.4),0,60,.5));const t=It(new ot,"rotor");t.position.set(0,60,-2.2),s.add(t);for(let n=0;n<3;n++){const i=O(re(1.2,26,.3,e,.15),0,13,0),r=new ot;r.rotation.z=n*Math.PI*2/3,r.add(i),t.add(r)}return s}function Sn(s,e,t,n,i,r,a,o=63){const c=[],l=[],h=[],d=(f,p,x,m,g,M,w,_,y)=>{for(const[b,v]of[[f,M],[p,w],[x,_],[f,M],[x,_],[m,y]])c.push(...b),l.push(...g),h.push(v[0]/a,v[1]/a)};o&1&&d([s,i,r],[n,i,r],[n,i,t],[s,i,t],[0,1,0],[s,r],[n,r],[n,t],[s,t]),o&2&&d([n,e,r],[n,e,t],[n,i,t],[n,i,r],[1,0,0],[r,e],[t,e],[t,i],[r,i]),o&4&&d([s,e,t],[s,e,r],[s,i,r],[s,i,t],[-1,0,0],[t,e],[r,e],[r,i],[t,i]),o&8&&d([s,e,r],[n,e,r],[n,i,r],[s,i,r],[0,0,1],[s,e],[n,e],[n,i],[s,i]),o&16&&d([n,e,t],[s,e,t],[s,i,t],[n,i,t],[0,0,-1],[n,e],[s,e],[s,i],[n,i]);const u=new Et;return u.setAttribute("position",new et(c,3)),u.setAttribute("normal",new et(l,3)),u.setAttribute("uv",new et(h,2)),u}function xs(s,e){const t=s.w,n=s.d,i=new Uint8Array(t*n),r=[];for(let a=0;a<n;a++)for(let o=0;o<t;o++){const c=a*t+o,l=s.m.cells[c];if(i[c]||!e(l.ch))continue;let h=o+1;for(;h<t&&!i[a*t+h]&&s.m.cells[a*t+h].ch===l.ch;)h++;let d=a+1;e:for(;d<n;){for(let u=o;u<h;u++)if(i[d*t+u]||s.m.cells[d*t+u].ch!==l.ch)break e;d++}for(let u=a;u<d;u++)for(let f=o;f<h;f++)i[u*t+f]=1;r.push({x0:o,z0:a,x1:h,z1:d,ch:l.ch,top:l.top})}return r}const Mi=(s,e={})=>new Ge({map:s.map,normalMap:s.normalMap,roughnessMap:s.roughnessMap,roughness:1,metalness:0,...e});class ou{constructor(e,t,n){P(this,"group",new ot);P(this,"water",[]);P(this,"floodMeshes",[]);P(this,"animated",[]);P(this,"lamps",[]);P(this,"sun");P(this,"hemi");P(this,"boatObj",null);P(this,"waterNorm");P(this,"minimap");P(this,"look");P(this,"trolley",null);P(this,"occ",null);this.w=e,this.scene=t;const i=this.group;t.add(i);const r=this.look=_a[e.m.id],a=e.m.id==="siel",o=e.w/2,c=e.d/2,l=(T,N,F,H=-.4,V,Q=!0)=>{const j=xs(e,ue=>ue===T).map(ue=>Sn(ue.x0,H,ue.z0,ue.x1,V??ue.top,ue.z1,N));if(!j.length)return;const J=new me(Si(j),F);J.castShadow=Q,J.receiveShadow=!0,i.add(J)},h=this.occ=d1(e),d=(T,N)=>x1(T,N,h,e,r),u=d(Mi(Zh(r.wall)),"wall"),f=Mi(Zh([104,112,116])),p=d(Mi(A1()),"ground");l("#",4,u,-.4,void 0,!0);for(const T of[".","A","B","L","g"])l(T,6,p,-.4,0,!1);l("~",4,f,-1.2,void 0,!1),l("b",4,f,-2.2,void 0,!1),l("c",2,d(Mi(Ll(!1)),"prop")),l("W",2.5,d(Mi(Ll(!0)),"prop")),l("h",2,Mi(Jh(),{metalness:.35})),l("s",2,Mi(Jh(),{metalness:.35}));const x=xs(e,T=>T==="C");r.containers.forEach((T,N)=>{const F=x.filter((H,V)=>V%3===N).map(H=>Sn(H.x0+.04,0,H.z0+.04,H.x1-.04,H.top,H.z1-.04,2.6));if(F.length){const H=new me(Si(F),d(Mi(R1(T),{metalness:.4}),"prop"));H.castShadow=H.receiveShadow=!0,i.add(H)}});const g=xs(e,T=>T==="#").map(T=>Sn(T.x0-.06,T.top,T.z0-.06,T.x1+.06,T.top+.18,T.z1+.06,2,31)),M=new me(Si(g),new Ge({color:3950156,roughness:.6}));M.castShadow=!0,i.add(M),this.dressWalls(u);for(const T of xs(e,N=>N==="o"))for(let N=T.z0;N<T.z1;N++)for(let F=T.x0;F<T.x1;F++){const H=z1([2055526,9057314,13214010][(F+N)%3]);H.position.set(F+.5,0,N+.5),i.add(Cn(H))}for(const T of xs(e,N=>N==="P")){const N=O1();N.position.set((T.x0+T.x1)/2,0,(T.z0+T.z1)/2),i.add(N);const F=N.getObjectByName("wheel");F&&this.animated.push(F)}const w=new Ge({color:14262814,roughness:.5,metalness:.5}),_=[];for(const T of xs(e,N=>N==="w")){const N=T.x1-T.x0>T.z1-T.z0,F=(T.x0+T.x1)/2,H=(T.z0+T.z1)/2,V=N?T.x1-T.x0:T.z1-T.z0;for(const J of[.55,1.05])_.push(N?Sn(T.x0,J,H-.03,T.x1,J+.06,H+.03,1):Sn(F-.03,J,T.z0,F+.03,J+.06,T.z1,1));for(let J=0;J<=V;J+=2){const ue=N?T.x0+J:F,oe=N?H:T.z0+J;_.push(Sn(ue-.04,0,oe-.04,ue+.04,1.1,oe+.04,1))}const Q=Sn(T.x0,-1.2,T.z0,T.x1,0,T.z1,3),j=new me(Q,p);j.receiveShadow=!0,i.add(j)}if(_.length){const T=new me(Si(_),w);T.castShadow=!0,i.add(T)}for(const T of e.m.ladders){const N=[];for(const H of[.15,.85])N.push(Sn(T.x+H-.03,0,T.z+.02,T.x+H+.03,T.top+.9,T.z+.08,1));for(let H=.3;H<T.top+.8;H+=.3)N.push(Sn(T.x+.15,H,T.z+.03,T.x+.85,H+.04,T.z+.07,1));const F=new me(Si(N),new Ge({color:14262814,metalness:.6,roughness:.4}));F.castShadow=!0,i.add(F)}this.waterNorm=C1(),this.waterNorm.repeat.set(6,6);const y=new Ge({color:1849924,roughness:.06,metalness:.1,normalMap:this.waterNorm,normalScale:new ie(.45,.45),transparent:!0,opacity:.88,envMapIntensity:1.6});if(a){const T=new me(new kn(16,44),y);T.rotation.x=-Math.PI/2,T.position.set(19,-.75,62),T.receiveShadow=!0,i.add(T),this.water.push(T)}for(const T of e.m.flood){const N=new me(new kn(T.x1-T.x0,T.z1-T.z0),y.clone());N.rotation.x=-Math.PI/2,N.position.set((T.x0+T.x1)/2,-9,(T.z0+T.z1)/2),N.visible=!1,i.add(N),this.floodMeshes.push(N)}const b=Qh("PEGEL ▲","#f2c230","#14333a");for(const[T,N]of r.gauges){const F=new me(new kn(1.6,.4),new Ge({map:b}));F.position.set(T+.13,.9,N),F.rotation.y=Math.PI/2,i.add(F)}for(const T of e.m.sites){const N=new me(new kn(T.rect.x1-T.rect.x0,T.rect.z1-T.rect.z0),new Ge({map:P1(T.id),transparent:!0,roughness:.6,polygonOffset:!0,polygonOffsetFactor:-2}));N.rotation.x=-Math.PI/2,N.position.set((T.rect.x0+T.rect.x1)/2,.01,(T.rect.z0+T.rect.z1)/2),N.receiveShadow=!0,i.add(N)}for(const[T,N,F,H]of r.signs){const V=new me(new kn(3.2,.8),new Ge({map:Qh(T),roughness:.5,emissive:1118481}));V.position.set(N+Math.sin(H)*.13,3.2,F+Math.cos(H)*.13),V.rotation.y=H,i.add(V)}const v=n>=3?10:n===2?7:n===1?4:2;r.lamps.forEach(([T,N,F],H)=>{const V=Math.sin(F),Q=Math.cos(F),j=k1();if(j.position.set(T+V*.1,4.2,N+Q*.1),j.rotation.y=F,i.add(j),H<v){const J=new Gi(16761722,9,16,1.6);J.position.set(T+V*.6,4,N+Q*.6),i.add(J),this.lamps.push(J)}});for(let T=r.bollards.z0;T<r.bollards.z1;T+=r.bollards.step){const N=F1();N.position.set(r.bollards.x,0,T),i.add(N)}a?this.sielLandmarks():this.werftLandmarks();const S=G1();S.position.set(r.lighthouse[0],0,r.lighthouse[1]),i.add(S);const I=S.getObjectByName("beacon");I&&this.animated.push(I);for(const[T,N]of r.turbines){const F=H1();F.position.set(T,0,N),i.add(F);const H=F.getObjectByName("rotor");H&&this.animated.push(H)}const C=new me(new gt(260,300,6,48,1,!0),new Ge({color:3885628,roughness:1,side:Jt}));C.position.set(o,0,c),i.add(C);const D=new me(new tc(300,48),new Ge({color:2375754,roughness:.15,metalness:.2,normalMap:this.waterNorm,normalScale:new ie(.3,.3)}));D.rotation.x=-Math.PI/2,D.position.set(o,-2.6,c),i.add(D),this.hemi=new id(...r.hemi),t.add(this.hemi),this.sun=new Ps(r.sunColor,r.sunPower),this.sun.position.set(o+r.sun[0],r.sun[1],c+r.sun[2]),this.sun.target.position.set(o,0,c),t.add(this.sun),t.add(this.sun.target),this.sun.castShadow=n>0;const U=this.sun.shadow.camera;U.left=-75,U.right=75,U.top=75,U.bottom=-75,U.near=1,U.far=220,this.sun.shadow.mapSize.set(n>=2?4096:2048,n>=2?4096:2048),this.sun.shadow.bias=-4e-4,this.sun.shadow.normalBias=.04,this.minimap=this.drawMinimap()}sielLandmarks(){const e=this.group,t=B1();t.position.set(19,-1.2,58),t.rotation.y=.05,e.add(t),this.boatObj=t;const n=Do();n.position.set(74.5,2.6,20.5),e.add(n);const i=n.getObjectByName("jib");i&&(i.rotation.y=.9)}werftLandmarks(){const e=this.group,t=(d,u,f,p,x=0)=>{d.position.set(u,f,p),d.rotation.y=x,e.add(Cn(d))};e.add(Cn(y1(23,53,-1.2))),e.add(Cn(jh(17.2,57,12.5,-1.2,3.6))),e.add(Cn(jh(28.8,57,12.5,-1.2,3.6)));const n=S1(52.5,81.2,26,5.5),i=n.getObjectByName("trolley");i&&(n.remove(i),this.trolley=Cn(i),e.add(this.trolley)),e.add(Cn(n)),t(Yh(26),60,5,78),t(Yh(19),65.5,5,81),t(b1(42,36.4,4),0,0,0),t($h(7),36.4,5.68,54),t($h(7),36.4,5.68,72);const r=Do();t(r,-9,0,44);const a=Do();t(a,92,0,6,2.2);const o=new Ge({color:7174012,roughness:.35,metalness:.85}),c=new Ge({color:4863526,roughness:.95}),l=[],h=[];for(const d of[39.4,44.6])l.push(Sn(d-.05,0,25.5,d+.05,.05,41.8,1));for(let d=26;d<34;d+=1.1)h.push(Sn(38.9,0,d,45.1,.02,d+.24,1));for(const[d,u]of[[l,o],[h,c]]){const f=new me(Si(d),u);f.receiveShadow=!0,e.add(f)}[[54.5,15260864],[62.5,11617324],[65.5,15260864]].forEach(([d,u],f)=>{const p=new kn(7,2.1,18,6),x=p.attributes.position;for(let g=0;g<x.count;g++)x.setZ(g,Math.sin(x.getX(g)*1.7+f)*.13*(1.05-x.getY(g)/2));p.computeVertexNormals();const m=new me(p,new Ge({color:u,roughness:.95,side:rn}));m.position.set(d,4.25,63),m.rotation.y=Math.PI/2,m.castShadow=m.receiveShadow=!0,e.add(m)})}dispose(){var t,n;this.scene.remove(this.group,this.hemi,this.sun,this.sun.target),(t=this.sun.shadow.map)==null||t.dispose(),this.sun.dispose(),(n=this.occ)==null||n.dispose();const e=new Set;this.group.traverse(i=>{const r=i;if(r.isMesh){r.geometry.dispose();for(const a of Array.isArray(r.material)?r.material:[r.material])e.add(a)}});for(const i of e){const r=i.map;r!=null&&r.userData.own&&r.dispose(),i.dispose()}}dressWalls(e){const t=this.w,n=[],i=[],r=[],a=[],o=[],c=(f,p)=>f>=0&&p>=0&&f<t.w&&p<t.d&&t.m.cells[p*t.w+f].ch!=="#"&&t.m.cells[p*t.w+f].top<.5,l=(f,p)=>f>=0&&p>=0&&f<t.w&&p<t.d&&t.m.cells[p*t.w+f].ch==="#",h=[...this.look.signs.map(([,f,p])=>[f,p]),...this.look.lamps];let d=0;for(const[f,p]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=f?t.w:t.d,m=f?t.d:t.w;for(let g=0;g<x;g++)for(let M=0;M<m;M++){const w=D=>f?l(g,D)&&c(g+f,D):l(D,g)&&c(D,g+p);if(!w(M))continue;let _=M;for(;_<m&&w(_);)_++;const y=_-M,b=f||p,v=b>0?g+1:g,S=f?t.m.cells[M*t.w+g].top:t.m.cells[g*t.w+M].top;d++;const I=(D,U,T,N,F,H=0)=>{const V=Math.min(v+b*H,v+b*(H+F)),Q=Math.max(v+b*H,v+b*(H+F));return f?Sn(V,T,D,Q,N,U,4):Sn(D,T,V,U,N,Q,4)},C=(D,U)=>h.some(([T,N])=>f?Math.abs(T-v)<.6&&Math.abs(N-D)<U:Math.abs(N-v)<.6&&Math.abs(T-D)<U);if(y>=4){const D=Math.max(1,Math.round(y/6)),U=y/D;for(let T=0;T<=D;T++){const N=Math.min(_-.3,Math.max(M+.3,M+T*U));C(N,2.1)||(n.push(I(N-.3,N+.3,-.1,S,.1)),o.push(I(N-.36,N+.36,S-.32,S-.1,.15)))}for(let T=0;T<D;T++){const N=M+(T+.5)*U;if(U<3.4||S<3.9||C(N,2.9))continue;const F=(d*7+T*3)%4;if(F===0){const H=S-1.5;r.push(I(N-.85,N+.85,H,H+.75,.07));for(const V of[-1,0,1])((d+T+V)%3?a:o).push(I(N+V*.54-.22,N+V*.54+.22,H+.1,H+.65,.02,.07))}else if(F===1){r.push(I(N-.5,N+.5,2.1,2.1+.7,.08));for(let V=0;V<5;V++)o.push(I(N-.42,N+.42,2.1+.08+V*.12,2.1+.14+V*.12,.02,.08))}else F===2&&(r.push(I(N-.28,N+.28,1.5,2.25,.16)),o.push(I(N-.02,N+.02,2.25,S-.3,.05)))}}if(y>=8&&d%2)for(const[D,U]of[[2.72,.07],[2.52,.045]]){const T=new gt(U,U,y,10);f?T.rotateX(Math.PI/2):T.rotateZ(Math.PI/2);const N=v+b*.18;T.translate(f?N:M+y/2,D,f?M+y/2:N),i.push(T.toNonIndexed());for(let F=M+1.5;F<_;F+=3)r.push(I(F-.05,F+.05,D-U-.03,D+U+.03,.27))}M=_}}const u=(f,p,x=!0)=>{if(!f.length)return;const m=new me(Si(f),p);m.castShadow=x,m.receiveShadow=!0,this.group.add(m)};u(n,e),u(i,new Ge({color:10115636,roughness:.45,metalness:.6})),u(r,new Ge({color:5069408,roughness:.5,metalness:.5}),!1),u(o,new Ge({color:2107436,roughness:.5,metalness:.4}),!1),u(a,new Ge({color:16761707,emissive:16753978,emissiveIntensity:1.5,roughness:.4}),!1)}drawMinimap(){const e=this.w,t=document.createElement("canvas"),n=3;t.width=e.w*n,t.height=e.d*n;const i=t.getContext("2d");for(let r=0;r<e.d;r++)for(let a=0;a<e.w;a++){const o=e.m.cells[r*e.w+a];i.fillStyle=o.ch==="#"?"rgba(0,0,0,0)":o.ch==="b"?"#173840":o.ch==="~"?"#21505a":o.ch==="A"||o.ch==="B"?"#5c4f22":o.top>1.2?"#3b4a50":o.top>.3?"#54666c":"#7d9096",i.fillRect(a*n,r*n,n,n)}i.fillStyle="#f2c230",i.font="bold 22px Arial",i.textAlign="center",i.textBaseline="middle";for(const r of e.m.sites)i.fillText(r.id,r.center.x*n,r.center.z*n);return t}update(e,t){this.waterNorm.offset.set(e*.012,e*.02);for(const n of this.animated)n.name==="rotor"?n.rotation.z=e*.6:n.name==="wheel"?n.rotation.z=e*1.4:n.name==="beacon"&&n.scale.setScalar(.85+.25*Math.max(0,Math.sin(e*2)));this.boatObj&&(this.boatObj.position.y=-1.25+Math.sin(e*.9)*.06,this.boatObj.rotation.z=Math.sin(e*.7)*.025),this.trolley&&(this.trolley.position.x=67+Math.sin(e*.12)*9);for(const n of this.floodMeshes)n.visible=t>-2,n.position.y=t;for(let n=0;n<this.lamps.length;n++)this.lamps[n].intensity=9*(.94+Math.sin(e*13+n*7)*.02+(Math.sin(e*.7+n)>.995?-.5:0))}}const lu=(s,e,t)=>{const n=Ya(s,e,t);return n.traverse(i=>{i.isMesh&&(i.name="")}),Cn(n,!0)},Xn=(s,e,t)=>s+(e-s)*t,cu=new k(0,-1,0),Fi=new k,ys=new k,hu=new k,Cd=new $i,uu=new k;function du(s,e,t){const r=s[0].position,a=Math.min(.28+.31-.004,Math.max(.12,Fi.subVectors(e,r).length()));Fi.normalize();const o=(.28*.28+a*a-.31*.31)/(2*.28*a),c=Math.sqrt(Math.max(0,1-o*o));ys.copy(t).addScaledVector(Fi,-t.dot(Fi)).normalize(),ys.multiplyScalar(.28*c).addScaledVector(Fi,.28*o),hu.copy(Fi).multiplyScalar(a).sub(ys).normalize(),ys.normalize(),s[0].quaternion.setFromUnitVectors(cu,ys),s[1].quaternion.setFromUnitVectors(cu,hu.applyQuaternion(Cd.copy(s[0].quaternion).invert()))}class V1{constructor(e,t,n){P(this,"hr",new k(.12,.3,-.3));P(this,"hl",new k(-.05,.3,-.4));P(this,"rig");P(this,"faction");P(this,"gunId","");P(this,"gun",null);P(this,"phase",0);P(this,"hit",0);P(this,"deadT",-1);P(this,"fallDir",1);P(this,"fallSide",0);P(this,"lastPos",new k);P(this,"vel",new k);P(this,"outline",null);this.p=e,this.faction=t,this.rig=Il(t,e.id%2),n.add(this.rig.root)}}class W1{constructor(e){P(this,"actors",new Map);P(this,"drops",new Map);P(this,"nades",new Map);P(this,"res");P(this,"resLight");P(this,"resPulse",0);P(this,"colorblind",!1);this.scene=e,this.res=ba(),this.res.visible=!1,e.add(this.res),this.resLight=new Gi(6280959,0,6,2),e.add(this.resLight)}clear(){for(const e of this.actors.values())this.scene.remove(e.rig.root);this.actors.clear();for(const e of this.drops.values())this.scene.remove(e);this.drops.clear();for(const e of this.nades.values())this.scene.remove(e);this.nades.clear(),this.res.visible=!1}onHit(e){const t=this.actors.get(e);t&&(t.hit=.18)}onKill(e,t,n){const i=this.actors.get(e);if(!i)return;i.deadT=0;const r=i.p.x-t,a=i.p.z-n,o=Math.atan2(-r,-a)-i.p.yaw;i.fallDir=Math.cos(o)>=0?-1:1,i.fallSide=Math.sin(o)*.6}beep(){this.resPulse=1}update(e,t,n,i,r){const a=new Set;for(const h of e.players){if(h.dummy&&!h.alive&&e.time-h.deadAt>1.4)continue;const d=e.side(h);let u=this.actors.get(h.id);(!u||u.faction!==d)&&(u&&this.scene.remove(u.rig.root),u=new V1(h,d,this.scene),this.actors.set(h.id,u)),a.add(h.id);const f=u.rig;if(f.root.visible=h.id!==i&&(h.alive||e.phase!=="buy"),!f.root.visible)continue;const p=Xn(h.px,h.x,t),x=Xn(h.py,h.y,t),m=Xn(h.pz,h.z,t);f.root.position.set(p,x,m),h.alive&&(u.deadT=-1,f.root.rotation.set(0,h.yaw,0));const g=h.slot===1?h.primary:h.slot===2?h.secondary:h.slot===3?{id:"messer",skin:0}:null,M=g?`${g.id}:${g.skin}`:h.slot===4?`nade:${h.nade}`:h.slot===5?"res":"";M!==u.gunId&&(u.gun&&f.hand.remove(u.gun),u.gun=null,u.gunId=M,g?u.gun=lu(g.id,g.skin,h.id*.13):h.slot===4&&h.nade?u.gun=Ba(h.nade):h.slot===5&&(u.gun=ba(),u.gun.scale.setScalar(.7)),u.gun&&(u.gun.position.set(0,.02,0),f.hand.add(u.gun))),this.animate(u,e,n,r)}for(const[h,d]of this.actors)a.has(h)||(this.scene.remove(d.rig.root),this.actors.delete(h));const o=new Set;for(const h of e.drops){o.add(h.id);let d=this.drops.get(h.id);d||(d=h.res?ba():lu(h.gun.id,h.gun.skin,h.id*.31),h.res||d.rotation.set(0,h.id*1.7,Math.PI/2),this.scene.add(d),this.drops.set(h.id,d)),d.position.set(h.x,h.y+(h.res?0:.04),h.z),h.res||(d.rotation.y+=n*0)}for(const[h,d]of this.drops)o.has(h)||(this.scene.remove(d),this.drops.delete(h));const c=new Set;for(const h of e.nades){c.add(h.id);let d=this.nades.get(h.id);d||(d=Ba(h.kind),d.scale.setScalar(1.6),this.scene.add(d),this.nades.set(h.id,d)),d.position.set(h.x,h.y+.06,h.z),h.rest||(d.rotation.x+=n*9,d.rotation.z+=n*5)}for(const[h,d]of this.nades)c.has(h)||(this.scene.remove(d),this.nades.delete(h));const l=e.res;if(this.resPulse=Math.max(0,this.resPulse-n*4),this.res.visible=l.state==="planted"||l.state==="defused"||l.state==="exploded"&&!1,l.state==="planted"||l.state==="defused"){this.res.position.set(l.x,l.y,l.z);const h=this.res.getObjectByName("core"),d=l.state==="planted";if(h){const u=h.material;u.emissiveIntensity=d?1.5+this.resPulse*6:.2,h.scale.setScalar(1+this.resPulse*.4)}this.resLight.position.set(l.x,l.y+.4,l.z),this.resLight.intensity=d?1.5+this.resPulse*10:0}else this.resLight.intensity=0}animate(e,t,n,i){const r=e.p,a=e.rig;if(!r.alive){e.deadT<0&&(e.deadT=0,e.fallDir=Math.random()<.5?-1:1),e.deadT+=n;const N=Math.min(1,e.deadT/.55),F=1-Math.pow(1-N,3),H=N>=1?0:Math.sin(N*Math.PI)*.05;a.root.rotation.set(e.fallDir*F*1.52,r.yaw,e.fallSide*F),a.root.position.y+=H,a.hips.position.y=Xn(.95,.2,F*.2),a.armR[0].rotation.set(Xn(a.armR[0].rotation.x,-2.6*e.fallDir,n*6),0,.5),a.armL[0].rotation.set(Xn(a.armL[0].rotation.x,-2.3*e.fallDir,n*6),0,-.6),a.legL[0].rotation.x=Xn(a.legL[0].rotation.x,.25,n*5),a.legR[0].rotation.x=Xn(a.legR[0].rotation.x,-.15,n*5),a.legL[1].rotation.x=-.3,a.legR[1].rotation.x=-.5,a.torso.rotation.x=Xn(a.torso.rotation.x,0,n*5),a.head.rotation.x=Xn(a.head.rotation.x,-.4*e.fallDir,n*4),e.gun&&(e.gun.visible=!1);return}e.gun&&(e.gun.visible=!0);const o=Math.hypot(r.vx,r.vz),c=Math.max(1,r.maxSpeed()),l=-Math.sin(r.yaw),h=-Math.cos(r.yaw),d=(r.vx*l+r.vz*h)/c,u=(r.vx*Math.cos(r.yaw)-r.vz*Math.sin(r.yaw))/c;e.phase+=n*(o*2.1+.001);const f=Math.min(1,o/4.5)*(r.onGround?1:.3),p=Math.sin(e.phase),x=Math.cos(e.phase),m=r.crouch;a.hips.position.y=.95-m*.42+Math.abs(x)*.03*f,a.hips.rotation.y=u*.35;const g=.62*f,M=Math.sign(d||1),w=g*M*Math.min(1,Math.abs(d)+.3);a.legL[0].rotation.set(m*1.25+p*w+.04,0,p*g*u*.6-.03),a.legR[0].rotation.set(m*1.05-p*w+.04,0,-p*g*u*.6+.03),a.legL[1].rotation.x=-m*1.95-.06-Math.max(0,x*M)*.95*f,a.legR[1].rotation.x=-m*1.75-.06-Math.max(0,-x*M)*.95*f,!r.onGround&&!r.ladder&&(a.legL[0].rotation.x=.75,a.legR[0].rotation.x=.25,a.legL[1].rotation.x=-1.1,a.legR[1].rotation.x=-.7);const _=r.pitch,y=-m*.28-.05-f*.06;e.hit=Math.max(0,e.hit-n),a.torso.rotation.set(_*.35+y-e.hit*1.2,-u*.35,0),a.head.rotation.set(_*.5-y,0,0);const b=r.slot===1&&r.primary?Le[r.primary.id].kind:r.slot===2?"pistol":r.slot===3?"knife":r.slot===4?"nade":"res",v=Math.max(0,1-(t.time-r.lastFire)/.1);let S=[.11,.37,-.27],I=[.07,.41,-.5];if(b==="pistol")S=[.03,.43,-.5],I=[-.02,.4,-.49];else if(b==="knife"){const N=(t.time-r.knifeSwing)/.3,F=N<1&&N>=0?Math.sin(N*Math.PI):0;S=[.16-F*.22,.34+F*.08,-.36-F*.2],I=[-.17,.3,-.33]}else b==="nade"?(S=r.input.fire||r.input.alt?[.3,.62,.08]:[.13,.38,-.4],I=[-.12,.4,-.42]):b==="res"&&(S=[.12,.16,-.34],I=[-.12,.16,-.34]);if(r.reloading){const N=Math.sin(i*1.6%1*Math.PI);I=[-.06+N*.08,.12+N*.2,-.24-N*.1]}(r.planting||r.defusing>0)&&(S=[.1,.08+Math.sin(i*9)*.02,-.42],I=[-.1,.08-Math.sin(i*9)*.02,-.42]);const C=_*.65-y,D=Math.sin(C),U=Math.cos(C),T=N=>{const F=N[1]-.4,H=N[2]+v*.03;return Fi.set(N[0],.4+F*U-H*D,F*D+H*U)};if(r.ladder){const N=Math.sin(i*8)*.12;S=[.17,.78+N,-.3],I=[-.17,.78-N,-.3],e.hr.set(...S),e.hl.set(...I)}else{const N=Math.min(1,n*16);e.hr.lerp(T(S),N),e.hl.lerp(T(I),N)}du(a.armR,e.hr,uu.set(.55,-1,.15)),du(a.armL,e.hl,uu.set(-.5,-1,.1)),a.hand.quaternion.copy(a.armR[0].quaternion).multiply(a.armR[1].quaternion).invert().multiply(Cd.setFromAxisAngle(ys.set(1,0,0),C+v*.05))}}const fu={concrete:[.62,.62,.6],wood:[.55,.4,.25],metal:[1,.75,.35],grate:[1,.7,.3],water:[.8,.9,.95],body:[.45,.06,.05],rail:[1,.7,.3],smoke:[.8,.8,.8]};class X1{constructor(e,t){P(this,"scene");P(this,"world");P(this,"N",1400);P(this,"pPos");P(this,"pVel");P(this,"pCol");P(this,"pLife");P(this,"pMax");P(this,"pSize");P(this,"pi",0);P(this,"points");P(this,"sparks");P(this,"sPos");P(this,"sVel");P(this,"sLife");P(this,"si",0);P(this,"SN",400);P(this,"tracers",[]);P(this,"ti",0);P(this,"decals",[]);P(this,"di",0);P(this,"shells",[]);P(this,"shi",0);P(this,"flashLight");P(this,"flashT",0);P(this,"boomLight");P(this,"boomT",0);P(this,"muzzleSprites",[]);P(this,"mi",0);P(this,"smoke");P(this,"smokeGeo");P(this,"fire");P(this,"fireGeo");P(this,"fireLights",[]);P(this,"onShellBounce",()=>{});this.scene=e,this.world=t;const n=this.N;this.pPos=new Float32Array(n*3),this.pVel=new Float32Array(n*3),this.pCol=new Float32Array(n*3),this.pLife=new Float32Array(n),this.pMax=new Float32Array(n),this.pSize=new Float32Array(n);const i=new Et;i.setAttribute("position",new gn(this.pPos,3)),i.setAttribute("color",new gn(this.pCol,3)),i.setAttribute("size",new gn(this.pSize,1)),this.points=new er(i,Uo(eu(),Oi,.85)),this.points.frustumCulled=!1,e.add(this.points);const r=this.SN;this.sPos=new Float32Array(r*3),this.sVel=new Float32Array(r*3),this.sLife=new Float32Array(r);const a=new Et;a.setAttribute("position",new gn(this.sPos,3)),this.sparks=new er(a,new ec({color:16760944,size:.045,map:ya(),transparent:!0,blending:Ei,depthWrite:!1})),this.sparks.frustumCulled=!1,e.add(this.sparks);const o=new gt(.008,.008,1,5,1,!0);o.rotateX(Math.PI/2),o.translate(0,0,-.5);const c=new Bi({color:16767120,transparent:!0,opacity:.85,blending:Ei,depthWrite:!1});for(let x=0;x<48;x++){const m=new me(o,c.clone());m.visible=!1,e.add(m),this.tracers.push({m,life:0})}const l=new kn(.11,.11),h=new Bi({map:tu(!1),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4}),d=new Bi({map:tu(!0),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4});for(let x=0;x<160;x++){const m=new me(l,x%2?h:d);m.visible=!1,m.userData.mats=[h,d],e.add(m),this.decals.push(m)}const u=new gt(.006,.006,.03,6),f=new Ge({color:13212218,metalness:1,roughness:.3});for(let x=0;x<40;x++){const m=new me(u,f);m.visible=!1,e.add(m),this.shells.push({m,vx:0,vy:0,vz:0,life:0,bounced:!1})}this.flashLight=new Gi(16756832,0,9,2),e.add(this.flashLight),this.boomLight=new Gi(16751168,0,30,1.6),e.add(this.boomLight);const p=new Kl({map:ya("rgba(255,236,170,1)","rgba(255,140,30,0)"),blending:Ei,depthWrite:!1,transparent:!0});for(let x=0;x<10;x++){const m=new Vu(p);m.visible=!1,e.add(m),this.muzzleSprites.push({s:m,life:0})}this.smokeGeo=new Et,this.smoke=new er(this.smokeGeo,Uo(eu(),Oi,.92)),this.smoke.frustumCulled=!1,e.add(this.smoke),this.fireGeo=new Et,this.fire=new er(this.fireGeo,Uo(ya("rgba(255,200,90,1)","rgba(255,60,10,0)"),Ei,1)),this.fire.frustumCulled=!1,e.add(this.fire);for(let x=0;x<3;x++){const m=new Gi(16742954,0,10,1.8);e.add(m),this.fireLights.push(m)}}burst(e,t,n,i,r,a=1.6,o=.35,c=.7,l=.6){const h=fu[r]??fu.concrete;for(let d=0;d<i;d++){const u=this.pi=(this.pi+1)%this.N;this.pPos.set([e,t,n],u*3),this.pVel.set([(Math.random()-.5)*a,Math.random()*a*l+.2,(Math.random()-.5)*a],u*3);const f=.85+Math.random()*.3;this.pCol.set([h[0]*f,h[1]*f,h[2]*f],u*3),this.pLife[u]=this.pMax[u]=c*(.6+Math.random()*.6),this.pSize[u]=o*(.6+Math.random()*.8)}}spark(e,t,n,i,r=4){for(let a=0;a<i;a++){const o=this.si=(this.si+1)%this.SN;this.sPos.set([e,t,n],o*3),this.sVel.set([(Math.random()-.5)*r,Math.random()*r*.8,(Math.random()-.5)*r],o*3),this.sLife[o]=.2+Math.random()*.35}}tracer(e,t,n,i,r,a){const o=Math.hypot(i-e,r-t,a-n);if(o<1.5)return;const c=this.tracers[this.ti=(this.ti+1)%this.tracers.length];c.m.position.set(e,t,n),c.m.lookAt(i,r,a),c.m.rotateY(Math.PI),c.m.scale.set(1,1,o),c.m.visible=!0,c.life=.07,c.m.material.opacity=.85}decal(e,t,n,i,r,a,o){const c=this.decals[this.di=(this.di+1)%this.decals.length];c.material=c.userData.mats[o?1:0],c.position.set(e+i*.012,t+r*.012,n+a*.012),c.lookAt(e+i,t+r,n+a),c.rotateZ(Math.random()*6.28),c.scale.setScalar(.7+Math.random()*.6),c.visible=!0}impact(e,t,n,i,r,a,o){if(o==="water"){this.burst(e,t+.05,n,8,"water",1.2,.3,.6,2.2);return}if(o==="body"){this.burst(e,t,n,5,"body",.9,.18,.4,.4);return}o!=="smoke"&&(this.burst(e+i*.05,t+r*.05,n+a*.05,o==="wood"?6:4,o,1,.22,.6,.5),(o==="metal"||o==="grate"||o==="rail")&&this.spark(e,t,n,8),this.decal(e,t,n,i,r,a,o==="metal"||o==="grate"))}muzzle(e,t,n,i=1){const r=this.muzzleSprites[this.mi=(this.mi+1)%this.muzzleSprites.length];r.s.position.set(e,t,n),r.s.scale.setScalar(.45*i*(.8+Math.random()*.4)),r.s.material.rotation=Math.random()*6,r.s.visible=!0,r.life=.045,this.flashLight.position.set(e,t,n),this.flashLight.intensity=6*i,this.flashT=.05}shell(e,t,n,i,r){const a=this.shells[this.shi=(this.shi+1)%this.shells.length];a.m.position.set(e,t,n),a.vx=i*2+(Math.random()-.5),a.vy=2+Math.random(),a.vz=r*2+(Math.random()-.5),a.life=2.5,a.bounced=!1,a.m.visible=!0}boom(e,t,n,i){this.burst(e,t+.4,n,i?70:34,"concrete",i?7:4.5,i?1.6:.9,i?2.4:1.3,.7),this.spark(e,t+.3,n,i?80:40,i?14:9),this.boomLight.position.set(e,t+1.5,n),this.boomLight.intensity=i?120:50,this.boomT=i?.5:.25}update(e,t,n,i){for(let a=0;a<this.N;a++){if(this.pLife[a]<=0){this.pSize[a]=0;continue}this.pLife[a]-=e;const o=a*3;this.pVel[o+1]-=e*(this.pCol[o]>.9&&this.pCol[o+2]>.85?6:.4),this.pVel[o]*=1-e*2,this.pVel[o+2]*=1-e*2,this.pPos[o]+=this.pVel[o]*e,this.pPos[o+1]+=this.pVel[o+1]*e,this.pPos[o+2]+=this.pVel[o+2]*e,this.pSize[a]+=e*.5,this.pLife[a]<=0&&(this.pSize[a]=0)}const r=this.points.geometry;r.attributes.position.needsUpdate=!0,r.attributes.size.needsUpdate=!0,r.attributes.color.needsUpdate=!0;for(let a=0;a<this.SN;a++){if(this.sLife[a]<=0){this.sPos[a*3+1]=-99;continue}this.sLife[a]-=e;const o=a*3;this.sVel[o+1]-=9.8*e,this.sPos[o]+=this.sVel[o]*e,this.sPos[o+1]+=this.sVel[o+1]*e,this.sPos[o+2]+=this.sVel[o+2]*e}this.sparks.geometry.attributes.position.needsUpdate=!0;for(const a of this.tracers)a.life>0&&(a.life-=e,a.m.material.opacity=Math.max(0,a.life/.07)*.85,a.life<=0&&(a.m.visible=!1));for(const a of this.muzzleSprites)a.life>0&&(a.life-=e,a.life<=0&&(a.s.visible=!1));this.flashT>0&&(this.flashT-=e,this.flashT<=0&&(this.flashLight.intensity=0)),this.boomT>0&&(this.boomT-=e,this.boomLight.intensity*=.9,this.boomT<=0&&(this.boomLight.intensity=0));for(const a of this.shells)if(a.life>0){a.life-=e,a.vy-=9.8*e;const o=a.m.position;o.x+=a.vx*e,o.y+=a.vy*e,o.z+=a.vz*e,a.m.rotation.x+=e*20,a.m.rotation.z+=e*13;const c=this.world.top(o.x,o.z)+.01;o.y<c&&(o.y=c,a.vy=-a.vy*.35,a.vx*=.5,a.vz*=.5,a.bounced||(a.bounced=!0,this.onShellBounce(o.x,o.y,o.z))),a.life<=0&&(a.m.visible=!1)}t&&this.updateSmoke(t,n,i)}updateSmoke(e,t,n){const i=this.world,r=[],a=[],o=[];for(const u of e.clouds)if(u.kind==="nebel"){const f=t-(u.end-16),p=u.end-t,x=Math.min(1,f/1.2)*Math.min(1,p/2.5);for(const m of u.cells){const g=m%i.w+.5,M=Math.floor(m/i.w)+.5,w=i.m.cells[m].top,y=(e.smokeHoles.has(m)?.6:3.4)*x,b=(m*9301+49297)%233280/233280;for(let v=0;v<2;v++){r.push(g+Math.sin(t*.3+b*6+v)*.25,w+.9+v*1.4+Math.sin(t*.4+b*3)*.1,M+Math.cos(t*.27+b*5+v)*.25),a.push(y*(.9+b*.3));const S=.78+b*.12-v*.06;o.push(S,S*1.01,S*1.03)}}}pu(this.smokeGeo,r,a,o);const c=[],l=[],h=[];let d=0;for(const u of e.clouds)if(u.kind==="brand"&&u.cells.length){for(const f of u.cells){const p=f%i.w+.5,x=Math.floor(f/i.w)+.5,m=i.m.cells[f].top;for(let g=0;g<2;g++){const M=Math.sin(t*17+f*1.3+g*2);c.push(p+(g-.5)*.4,m+.25+g*.35+M*.05,x+Math.sin(f+g)*.3),l.push(.9+M*.25-g*.2),h.push(1,.75-g*.2,.35)}}if(d<this.fireLights.length){const f=this.fireLights[d++];f.position.set(u.x,u.y+.8,u.z),f.intensity=14+Math.sin(t*23)*4}}for(;d<this.fireLights.length;d++)this.fireLights[d].intensity=0;pu(this.fireGeo,c,l,h)}smokeAt(e,t,n,i){var o;const r=this.world,a=Math.floor(i)*r.w+Math.floor(t);if(r.smoke[a]>0&&!e.smokeHoles.has(a)&&n<((o=r.m.cells[a])==null?void 0:o.top)+3.4){const c=e.clouds.find(l=>l.kind==="nebel"&&l.cells.includes(a));return c?Math.min(1,(e.time-(c.end-16))/1.2)*Math.min(1,(c.end-e.time)/2.5):0}return 0}}function pu(s,e,t,n){s.setAttribute("position",new et(e,3)),s.setAttribute("size",new et(t,1)),s.setAttribute("color",new et(n,3)),s.computeBoundingSphere()}function Uo(s,e,t){return new dn({uniforms:{uPost:ir,map:{value:s},opacity:{value:t},scale:{value:600}},transparent:!0,depthWrite:!1,blending:e,vertexColors:!0,vertexShader:"attribute float size; varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * 600.0 / max(0.3, -mv.z); gl_Position = projectionMatrix * mv; }",fragmentShader:`${bd} uniform sampler2D map; uniform float opacity; varying vec3 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(npDisplay(vC * t.rgb, 0.9), t.a * opacity); if (gl_FragColor.a < 0.01) discard; }`})}const q1={pistol:{pos:[.125,-.135,-.43],support:0,supportY:-.06},smg:{pos:[.14,-.165,-.38],support:-.24,supportY:.03},rifle:{pos:[.14,-.17,-.4],support:-.34,supportY:.03},shotgun:{pos:[.14,-.17,-.41],support:-.33,supportY:.02},sniper:{pos:[.14,-.165,-.38],support:-.36,supportY:.01},mg:{pos:[.16,-.19,-.43],support:-.32,supportY:0},knife:{pos:[.16,-.15,-.3],support:0,supportY:0},nade:{pos:[.15,-.16,-.3],support:0,supportY:0},res:{pos:[.02,-.2,-.36],support:.1,supportY:0}};class vs{constructor(e=120,t=14){P(this,"v",0);P(this,"x",0);this.k=e,this.d=t}step(e,t){const n=Math.max(1,Math.ceil(t*120)),i=t/n;for(let r=0;r<n;r++)this.v+=((e-this.x)*this.k-this.v*this.d)*i,this.x+=this.v*i;return this.x}kickBy(e){this.v+=e}}class j1{constructor(){P(this,"scene",new Ts);P(this,"camera");P(this,"root",new ot);P(this,"holder",new ot);P(this,"model",null);P(this,"key","");P(this,"armL");P(this,"armR");P(this,"faction",0);P(this,"glove",0);P(this,"knife",0);P(this,"flash");P(this,"flashLight");P(this,"flashT",0);P(this,"sx",new vs(90,12));P(this,"sy",new vs(90,12));P(this,"kz",new vs(260,18));P(this,"kp",new vs(240,17));P(this,"land",new vs(150,13));P(this,"drawS",new vs(70,11));P(this,"bobPhase",0);P(this,"throwT",-9);P(this,"swingT",-9);P(this,"swingHeavy",!1);P(this,"lastDraw",-9);P(this,"magOut",!1);this.camera=new mn(56,1,.01,10),this.scene.add(new id(12374236,3160124,1.6));const e=new Ps(16763034,2.4);e.position.set(-1,1.2,.6),this.scene.add(e);const t=new Ps(9419007,1);t.position.set(1,.4,-1),this.scene.add(t),this.scene.add(this.root),this.root.add(this.holder);const n=au(0,0);this.armL=n.left,this.armR=n.right,this.holder.add(this.armL),this.holder.add(this.armR),this.flash=new Vu(new Kl({map:ya("rgba(255,240,190,1)","rgba(255,150,40,0)"),blending:Ei,depthWrite:!1,transparent:!0})),this.flash.visible=!1,this.scene.add(this.flash),this.flashLight=new Gi(16756832,0,2,2),this.scene.add(this.flashLight)}setEnv(e){this.scene.environment=e}setLook(e,t,n){if(e===this.faction&&t===this.glove&&n===this.knife&&this.armL)return;this.faction=e,this.glove=t,this.knife=n,this.holder.remove(this.armL),this.holder.remove(this.armR);const i=au(e,t);this.armL=i.left,this.armR=i.right,this.holder.add(this.armL),this.holder.add(this.armR),this.key=""}resize(e){const t=Math.max(0,1-e);this.camera.aspect=e,this.camera.fov=56+t*30,this.camera.updateProjectionMatrix(),this.root.position.x=-t*.11,this.root.position.z=-t*.16}onFire(e,t){var a,o;const n=Le[t];this.kz.kickBy(n.kind==="sniper"?5:n.kind==="shotgun"?4.5:n.kind==="pistol"?2.6:2.2),this.kp.kickBy(n.kind==="sniper"||n.kind==="shotgun"?9:n.kind==="pistol"?7:3.5+Math.random()),this.sx.kickBy((Math.random()-.5)*.6);const i=(a=this.model)==null?void 0:a.getObjectByName("muzzle");i&&!n.silent?(i.getWorldPosition(this.flash.position),this.flash.scale.setScalar(n.kind==="smg"||n.kind==="pistol"?.12:.2),this.flash.material.rotation=Math.random()*6,this.flash.visible=!0,this.flashLight.position.copy(this.flash.position),this.flashLight.intensity=3,this.flashT=.04):i&&n.silent&&(i.getWorldPosition(this.flash.position),this.flash.scale.setScalar(.05),this.flash.visible=!0,this.flashT=.03);const r=(o=this.model)==null?void 0:o.getObjectByName("bolt");r&&(r.userData.kick=1)}onThrow(){this.throwT=performance.now()/1e3}onKnife(e){this.swingT=performance.now()/1e3,this.swingHeavy=e}onLand(e){this.land.kickBy(-Math.min(3,e*.9))}update(e,t,n,i,r,a,o){var J,ue;const c=performance.now()/1e3,l=t.time;if(this.root.visible=!o&&e.alive,!this.root.visible)return;const h=e.slot===1?e.primary:e.slot===2?e.secondary:e.slot===3?{id:"messer",skin:[0,10,12][this.knife]??0}:null,d=h?`${h.id}:${h.skin}`:e.slot===4?`nade:${e.nade}`:e.slot===5?"res":"",u=h?Le[h.id].kind:e.slot===4?"nade":"res";if(d!==this.key){if(this.model&&(this.holder.remove(this.model),this.model.traverse(oe=>{var K;return(K=oe.geometry)==null?void 0:K.dispose()})),this.key=d,this.model=null,h){this.model=Cn(Ya(h.id,h.skin,e.id*.13+.2));for(const oe of this.model.children)oe.name&&oe.type==="Group"&&oe.children.length&&Cn(oe)}else e.slot===4&&e.nade?(this.model=Ba(e.nade),this.model.scale.setScalar(1.3)):e.slot===5&&(this.model=ba(),this.model.scale.setScalar(.62));this.model&&(this.model.traverse(oe=>{oe.castShadow=!1,oe.frustumCulled=!1}),this.holder.add(this.model)),this.drawS.x=1,this.drawS.v=0,this.lastDraw=l}const f=q1[u],p=this.sx.step(-i*.0016,n),x=this.sy.step(r*.0016,n),m=Math.hypot(e.vx,e.vz),g=e.onGround?Math.min(1,m/5):0;this.bobPhase+=n*(6+m*1.4)*(g>.05?1:.2);const M=Math.sin(this.bobPhase)*.011*g*a,w=-Math.abs(Math.cos(this.bobPhase))*.012*g*a+Math.sin(c*1.6)*.0015,_=this.kz.step(0,n),y=this.kp.step(0,n),b=this.land.step(0,n),v=this.drawS.step(0,n);let S=f.pos[0]+M+p*.6,I=f.pos[1]+w+x*.5+b*.02-v*.22-e.crouch*.008,C=f.pos[2]+_*.012,D=y*.012+x*1.2-v*.9+b*.02,U=p*1.5,T=p*.8+M*2-v*.3;const N=h?Le[h.id]:null;let F=f.support,H=f.supportY,V=0;if(e.reloading&&N&&N.mag>0)if(N.shellReload){const oe=(e.reloadAdd-l)/N.reload;T+=.35,D+=.1,F=-.05-Math.max(0,Math.sin(oe*Math.PI))*.08,H=-.06}else{const oe=1-Math.max(0,e.reloadEnd-l)/N.reload,K=Math.sin(Math.min(1,oe*1.25)*Math.PI);T+=K*.55,D+=K*.18,I-=K*.02,oe>.15&&oe<N.reloadAt&&(V=Math.min(1,(oe-.15)/.15),F=f.support*.3,H=-.12-V*.05),oe>=N.reloadAt-.05&&(V=Math.max(0,1-(oe-N.reloadAt+.05)/.08),F=f.support*.5,H=-.07),oe>N.reloadAt+.05&&oe<N.reloadAt+.2&&(D+=.06),oe>.88&&(F=f.support),!this.magOut&&oe>.15&&(this.magOut=!0),oe>N.reloadAt&&(this.magOut=!1)}else this.magOut=!1;const Q=(J=this.model)==null?void 0:J.getObjectByName("mag");Q&&(Q.userData.y===void 0&&(Q.userData.y=Q.position.y),Q.position.y=Q.userData.y-V*.25,Q.visible=V<.95);const j=(ue=this.model)==null?void 0:ue.getObjectByName("bolt");if(j&&(j.userData.z===void 0&&(j.userData.z=j.position.z),j.userData.kick=Math.max(0,(j.userData.kick??0)-n*14),j.position.z=j.userData.z+j.userData.kick*(u==="shotgun"?.08:.03)),e.inspectEnd>l&&h){const oe=1-(e.inspectEnd-l)/2.4,K=Math.sin(oe*Math.PI);U+=K*1.1*(oe<.5,1),T+=K*.5+Math.sin(oe*Math.PI*2)*.25,S-=K*.06,I+=K*.03}if(u==="knife"){const oe=(c-this.swingT)/(this.swingHeavy?.6:.32);if(oe<1){const K=Math.sin(oe*Math.PI);this.swingHeavy?(C-=K*.16,D-=K*.4):(S-=K*.2,U+=K*1.1,T-=K*.6)}}if(u==="nade"){(e.input.fire||e.input.alt)&&(I+=.05,C+=.06,D-=.5);const K=(c-this.throwT)/.5;if(K<1){const $=Math.sin(K*Math.PI);C-=$*.25,I+=$*.1,D-=$*.9}}if(u==="res"&&e.planting>0){const oe=Math.min(1,(l-e.planting)/.4);I-=oe*.1,C-=oe*.06,D+=oe*.5}t.time-this.lastDraw<.05,this.holder.position.set(S,I,C),this.holder.rotation.set(D,U,T),this.model&&(this.model.position.set(0,0,0),this.model.rotation.set(0,0,0)),this.armR.position.set(0,-.02,.03),this.armR.rotation.set(.25,.25,.1),u==="knife"||u==="nade"?(this.armL.position.set(-.32,-.12,.05),this.armL.rotation.set(.4,-.4,-.2)):u==="pistol"?(this.armL.position.set(-.02,-.04,.05),this.armL.rotation.set(.3,-.45,-.3)):u==="res"?(this.armL.position.set(-.16,-0,.04),this.armL.rotation.set(.2,-.3,-.1),this.armR.position.set(.16,-0,.04)):(this.armL.position.set(-.03,H-.01,F+.02),this.armL.rotation.set(.35,-.55,-.35)),this.flashT>0&&(this.flashT-=n,this.flashT<=0&&(this.flash.visible=!1,this.flashLight.intensity=0))}}const _s=44100;let zo=12345;const Mt=()=>(zo=zo*16807%2147483647,zo/2147483647*2-1),Y1={moewe:{low:1800,body:.5,decay:.07,crack:.25,thump:.25,mech:.6,vol:.45},krabbe:{low:2600,body:.8,decay:.09,crack:.6,thump:.4,mech:.5,vol:.7},anker:{low:1500,body:1,decay:.22,crack:.9,thump:1,mech:.4,vol:1},stint:{low:3200,body:.7,decay:.07,crack:.5,thump:.3,mech:.6,vol:.62},kescher:{low:1200,body:1,decay:.3,crack:.6,thump:1,mech:.3,vol:1},lotse:{low:2400,body:.85,decay:.12,crack:.8,thump:.6,mech:.4,vol:.85},brecher:{low:1900,body:.95,decay:.15,crack:.9,thump:.75,mech:.4,vol:.92},dorn:{low:2800,body:.9,decay:.2,crack:1,thump:.6,mech:.5,vol:.95},leuchtturm:{low:1300,body:1,decay:.42,crack:1,thump:1,mech:.6,vol:1},walross:{low:1700,body:1,decay:.14,crack:.8,thump:.85,mech:.5,vol:.95},messer:{low:6e3,body:.1,decay:.05,crack:0,thump:0,mech:0,vol:.3}};class $1{constructor(e){P(this,"ctx");P(this,"master");P(this,"sfx");P(this,"music");P(this,"amb");P(this,"verb");P(this,"verbIn");P(this,"bufs",new Map);P(this,"musicSrc",null);P(this,"musicKey","");P(this,"ambSrc",[]);P(this,"listener",{x:0,y:0,z:0});P(this,"occlude",()=>!1);P(this,"indoor",.3);this.ctx=new AudioContext({latencyHint:"interactive"}),this.master=this.ctx.createGain(),this.master.connect(this.ctx.destination);const t=this.ctx.createDynamicsCompressor();t.threshold.value=-14,t.ratio.value=4,t.connect(this.master),this.sfx=this.ctx.createGain(),this.sfx.connect(t),this.music=this.ctx.createGain(),this.music.connect(this.master),this.amb=this.ctx.createGain(),this.amb.connect(this.master),this.verb=this.ctx.createConvolver(),this.verb.buffer=this.impulse(1.8,2.6),this.verbIn=this.ctx.createGain(),this.verbIn.gain.value=.5,this.verbIn.connect(this.verb),this.verb.connect(t),this.setVolumes(e),this.build()}setVolumes(e){this.master.gain.value=e.master,this.sfx.gain.value=e.sfx,this.music.gain.value=e.music*.5,this.amb.gain.value=e.amb*.6}resume(){this.ctx.state!=="running"&&this.ctx.resume()}impulse(e,t){const n=Math.floor(_s*e),i=this.ctx.createBuffer(2,n,_s);for(let r=0;r<2;r++){const a=i.getChannelData(r);for(let o=0;o<n;o++)a[o]=Mt()*Math.pow(1-o/n,t)*(o<200?o/200:1)}return i}make(e,t){const n=Math.max(1,Math.floor(_s*e)),i=this.ctx.createBuffer(1,n,_s),r=i.getChannelData(0);for(let o=0;o<n;o++)r[o]=t(o/_s,o);let a=0;for(let o=0;o<n;o++)a=Math.max(a,Math.abs(r[o]));if(a>.98)for(let o=0;o<n;o++)r[o]*=.98/a;return i}lp(e){const t=1-Math.exp(-2*Math.PI*e/_s);let n=0;return i=>n+=t*(i-n)}hp(e){const t=this.lp(e);return n=>n-t(n)}build(){for(const[u,f]of Object.entries(Y1))if(u!=="messer")for(const p of[!1,!0]){const x=this.lp(p?900:f.low),m=this.hp(2500),g=this.lp(180),M=p?f.decay*3+.5:f.decay*2.4+.12;this.bufs.set(`shot:${u}:${p?1:0}`,this.make(M,w=>{const _=w<.006?m(Mt())*f.crack*(1-w/.006)*(p?.2:1.6):0,y=x(Mt())*f.body*Math.exp(-w/(f.decay*(p?1.8:1)))*1.6,b=110*Math.exp(-w*18)+42,v=Math.sin(2*Math.PI*b*w)*f.thump*Math.exp(-w/.09)*(p?.6:1.1),S=!p&&w>.03&&w<.036?m(Mt())*f.mech*.5:0,I=p?g(Mt())*.4*Math.exp(-Math.abs(w-.25)/.12):0;return(_+y+v+S+I)*f.vol}))}const e={concrete:[1400,.05,0],metal:[3200,.09,1],grate:[2600,.12,.8],wood:[700,.07,0],water:[900,.22,0],rail:[3e3,.08,1]};for(const[u,[f,p,x]]of Object.entries(e))for(let m=0;m<4;m++){const g=this.lp(f*(.85+m*.1)),M=this.lp(400+m*60),w=380+m*70+(u==="grate"?260:0);this.bufs.set(`step:${u}:${m}`,this.make(u==="water"?.4:.2,_=>{const y=g(Mt())*Math.exp(-_/p)*(_<.002?_/.002:1),b=_>.06?M(Mt())*.5*Math.exp(-(_-.06)/p):0,v=x?Math.sin(2*Math.PI*w*_)*x*.25*Math.exp(-_/.08):0,S=u==="water"?g(Mt())*.8*Math.exp(-Math.abs(_-.08)/.07):0;return(y+b+v+S)*.9}))}const t={concrete:[2500,.04],metal:[5e3,.12],wood:[1100,.05],grate:[4200,.1],water:[1500,.18],body:[500,.06],smoke:[800,.02],rail:[4e3,.1]};for(const[u,[f,p]]of Object.entries(t)){const x=this.lp(f),m=1800+f*.3;this.bufs.set(`imp:${u}`,this.make(.25,g=>x(Mt())*Math.exp(-g/p)*1.2+(u==="metal"||u==="grate"||u==="rail"?Math.sin(2*Math.PI*m*g)*.3*Math.exp(-g/.07):0)))}const n=(u,f)=>{const p=this.hp(u);return this.make(f+.03,x=>p(Mt())*Math.exp(-x/f)*.8)};this.bufs.set("magout",n(1500,.03)),this.bufs.set("magin",n(2200,.025)),this.bufs.set("bolt",this.make(.18,u=>{const f=this.hp(1800);return(u<.02?f(Mt()):0)+(u>.09&&u<.11?Mt()*.7:0)})),this.bufs.set("shell",this.make(.12,u=>Math.sin(2*Math.PI*3800*u)*.3*Math.exp(-u/.03)+Math.sin(2*Math.PI*5200*u)*.15*Math.exp(-u/.02))),this.bufs.set("empty",n(3e3,.01)),this.bufs.set("draw",(()=>{const u=this.lp(3e3);return this.make(.3,f=>u(Mt())*.4*Math.sin(Math.PI*Math.min(1,f/.3)))})()),this.bufs.set("swish",(()=>{const u=this.lp(2500);return this.make(.22,f=>u(Mt())*Math.sin(Math.PI*f/.22)*.9)})()),this.bufs.set("jump",(()=>{const u=this.lp(600);return this.make(.12,f=>u(Mt())*Math.exp(-f/.04))})()),this.bufs.set("hit",this.make(.08,u=>Math.sin(2*Math.PI*1900*u)*Math.exp(-u/.025)*.5)),this.bufs.set("head",this.make(.3,u=>(Math.sin(2*Math.PI*2600*u)*.5+Math.sin(2*Math.PI*3900*u)*.3)*Math.exp(-u/.08))),this.bufs.set("hurt",(()=>{const u=this.lp(400);return this.make(.2,f=>u(Mt())*Math.exp(-f/.05)*1.4)})()),this.bufs.set("kill",this.make(.35,u=>Math.sin(2*Math.PI*(500+u*900)*u)*Math.exp(-u/.12)*.4)),this.bufs.set("ui",this.make(.06,u=>Math.sin(2*Math.PI*1200*u)*Math.exp(-u/.015)*.4)),this.bufs.set("buy",this.make(.2,u=>(Math.sin(2*Math.PI*880*u)+Math.sin(2*Math.PI*1320*u)*(u>.06?1:0))*Math.exp(-u/.08)*.3)),this.bufs.set("beep",this.make(.14,u=>(Math.sin(2*Math.PI*1760*u)*.6+Math.sin(2*Math.PI*2640*u)*.25)*(u<.1?1:Math.exp(-(u-.1)/.01)))),this.bufs.set("hum",this.make(1,u=>(Math.sin(2*Math.PI*110*u)+Math.sin(2*Math.PI*165*u)*.5)*.25)),this.bufs.set("boom",(()=>{const u=this.lp(260),f=this.lp(2e3);return this.make(3.5,p=>u(Mt())*2.2*Math.exp(-p/.9)+f(Mt())*Math.exp(-p/.08)+Math.sin(2*Math.PI*(60*Math.exp(-p*2)+28)*p)*Math.exp(-p/.7))})()),this.bufs.set("defuse",this.make(.8,u=>Math.sin(2*Math.PI*(1200-u*900)*u)*Math.exp(-u/.3)*.5));const i=this.lp(250),r=this.lp(1500);this.bufs.set("pop:spreng",this.make(2.2,u=>i(Mt())*2*Math.exp(-u/.5)+r(Mt())*Math.exp(-u/.05)*1.4+Math.sin(2*Math.PI*(70*Math.exp(-u*3)+30)*u)*Math.exp(-u/.4)));const a=this.hp(3e3);this.bufs.set("pop:blitz",this.make(1.2,u=>a(Mt())*Math.exp(-u/.04)*1.5+Math.sin(2*Math.PI*3100*u)*.2*Math.exp(-u/.6)));const o=this.lp(5e3),c=this.hp(800);this.bufs.set("pop:nebel",this.make(2.5,u=>c(o(Mt()))*.6*Math.min(1,u/.05)*Math.exp(-u/1.2)));const l=this.lp(1200);this.bufs.set("pop:brand",this.make(1,u=>l(Mt())*Math.exp(-u/.25)*1.2+(Mt()>.995?Mt():0))),this.bufs.set("pop:koeder",this.make(.2,u=>Math.sin(2*Math.PI*900*u)*Math.exp(-u/.05)*.3)),this.bufs.set("fire",(()=>{const u=this.lp(1600);return this.make(2,f=>u(Mt())*.35+(Mt()>.997?Mt()*.8:0)*Math.sin(Math.PI*f/2))})()),this.bufs.set("bounce",this.make(.08,u=>Math.sin(2*Math.PI*2100*u)*Math.exp(-u/.02)*.5+Mt()*.2*Math.exp(-u/.01))),this.bufs.set("ring",this.make(3,u=>Math.sin(2*Math.PI*4100*u)*.25*Math.exp(-u/1.4))),this.bufs.set("throw",(()=>{const u=this.lp(1800);return this.make(.25,f=>u(Mt())*Math.sin(Math.PI*f/.25)*.6)})());const h=this.lp(500),d=this.lp(180);this.bufs.set("amb:waves",this.make(8,u=>h(Mt())*(.45+.4*Math.sin(2*Math.PI*u/4)**2)*1.3*Math.min(1,u*2,(8-u)*2))),this.bufs.set("amb:wind",this.make(8,u=>d(Mt())*(.6+.4*Math.sin(2*Math.PI*u/8+1))*1.6*Math.min(1,u*2,(8-u)*2))),this.bufs.set("gull",this.make(.9,u=>{const f=1700+600*Math.sin(u*9)-u*500;return Math.sin(2*Math.PI*f*u+Math.sin(2*Math.PI*30*u)*2)*Math.exp(-u/.4)*.3*(u%.3<.22?1:.2)})),this.bufs.set("drip",this.make(.15,u=>Math.sin(2*Math.PI*(1400-u*3e3)*u)*Math.exp(-u/.03)*.3)),this.buildMusic()}buildMusic(){const e=l=>220*Math.pow(2,(l-9)/12),t=(l,h,d)=>{let u=0;for(const f of l)for(const p of[-.003,.003]){const x=h*f*(1+p)%1;u+=(x*2-1)*.12}return u*d},n=[[9,12,16],[5,9,12],[0,4,7],[4,7,11]].map(l=>l.map(h=>e(h-12))),i=this.lp(900),r=this.lp(2400);this.bufs.set("music:menu",this.make(16,l=>{const h=Math.floor(l/4)%4,d=l%4,u=Math.min(1,d/.8)*Math.min(1,(4-d)/.6+.3),f=n[h],p=Math.floor(l/.25),x=l%.25,m=f[p%3]*(p%6<3?2:4),g=Math.sin(2*Math.PI*m*l)*Math.exp(-x/.12)*.22*(p%8===7?0:1),M=Math.sin(2*Math.PI*f[0]/2*l)*.25*Math.min(1,d/.1)*Math.exp(-d/3);return i(t(n[h],l,u))+r(g)+M}));const a=this.lp(1400);this.bufs.set("music:start",this.make(2.2,l=>a(t([e(-3),e(4),e(9),e(12)],l,Math.min(1,l/.15)*Math.exp(-l/1.1)))*1.6)),this.bufs.set("music:tense",this.make(1,l=>{const h=l%.5;return Math.sin(2*Math.PI*55*l)*Math.exp(-h/.09)*.7*(h<.25?1:.5)+Math.sin(2*Math.PI*e(21)*l)*.05*Math.exp(-l/.4)}));const o=this.lp(2e3);this.bufs.set("music:win",this.make(3,l=>{const h=[e(0),e(4),e(7),e(12)],d=Math.min(3,Math.floor(l/.18));return o(t([h[d],h[d]*1.5],l,Math.exp(-Math.max(0,l-d*.18)/.9)))*1.4}));const c=this.lp(900);this.bufs.set("music:loss",this.make(3,l=>{const h=[e(7),e(3),e(0),e(-5)],d=Math.min(3,Math.floor(l/.3));return c(t([h[d],h[d]*1.2],l,Math.exp(-Math.max(0,l-d*.3)/1.1)))*1.4}))}play(e,t={}){const n=this.bufs.get(e);if(!n||this.ctx.state!=="running")return null;const i=this.ctx.createBufferSource();i.buffer=n,i.playbackRate.value=t.rate??1;const r=this.ctx.createGain();r.gain.value=t.vol??1,i.connect(r);let a=r;if(t.x!==void 0){const c=this.ctx.createPanner();c.panningModel="HRTF",c.distanceModel="inverse",c.refDistance=2.5,c.maxDistance=t.range??80,c.rolloffFactor=1.2,c.positionX.value=t.x,c.positionY.value=t.y??1,c.positionZ.value=t.z??0;const l=Math.hypot(t.x-this.listener.x,(t.z??0)-this.listener.z);if(l>(t.range??80))return null;if(!t.noOcclude&&l>1.5&&this.occlude(t.x,t.y??1,t.z??0)){const h=this.ctx.createBiquadFilter();h.type="lowpass",h.frequency.value=700,r.connect(h),h.connect(c),r.gain.value*=.7}else r.connect(c);a=c}a.connect(t.bus??this.sfx);const o=t.verb??this.indoor*.5;if(o>0){const c=this.ctx.createGain();c.gain.value=o,a.connect(c),c.connect(this.verbIn)}return i.start(),i}shot(e,t,n,i,r){const a=Math.hypot(t-this.listener.x,i-this.listener.z),o=a>28&&!r;this.play(`shot:${e}:${o?1:0}`,r?{vol:.9,rate:.97+Math.random()*.06,verb:.25+this.indoor*.4}:{x:t,y:n,z:i,vol:1.6,range:140,rate:.96+Math.random()*.08,verb:.3})}step(e,t,n,i,r,a){const o=`step:${e}:${Math.floor(Math.random()*4)}`;r?this.play(o,{vol:.32,verb:.05}):this.play(o,{x:t,y:n,z:i,vol:a?2.6:1.4,range:26,verb:.05})}nade(e,t,n,i){this.play(`pop:${e}`,{x:t,y:n,z:i,vol:e==="spreng"?2.2:1.2,range:120,verb:.5})}startAmbience(){this.stopAmbience();for(const[e,t]of[["amb:waves",.6],["amb:wind",.35]]){const n=this.ctx.createBufferSource();n.buffer=this.bufs.get(e),n.loop=!0;const i=this.ctx.createGain();i.gain.value=t,n.connect(i),i.connect(this.amb),n.start(),this.ambSrc.push(n)}}stopAmbience(){for(const e of this.ambSrc)try{e.stop()}catch{}this.ambSrc=[]}playMusic(e){if(this.musicKey===e)return;if(this.musicKey=e,this.musicSrc){const i=this.musicSrc;try{i.stop(this.ctx.currentTime+.4)}catch{}this.musicSrc=null}if(!e)return;const t=this.ctx.createBufferSource();t.buffer=this.bufs.get(`music:${e}`),t.loop=!0;const n=this.ctx.createGain();n.gain.value=0,n.gain.linearRampToValueAtTime(e==="tense"?.7:.55,this.ctx.currentTime+1),t.connect(n),n.connect(this.music),t.start(),this.musicSrc=t}sting(e){this.play(`music:${e}`,{bus:this.music,vol:.7})}setListener(e,t,n,i){this.listener={x:e,y:t,z:n};const r=this.ctx.listener,a=this.ctx.currentTime;r.positionX&&(r.positionX.setTargetAtTime(e,a,.01),r.positionY.setTargetAtTime(t,a,.01),r.positionZ.setTargetAtTime(n,a,.01),r.forwardX.setTargetAtTime(-Math.sin(i),a,.01),r.forwardY.setTargetAtTime(0,a,.01),r.forwardZ.setTargetAtTime(-Math.cos(i),a,.01),r.upX.value=0,r.upY.value=1,r.upZ.value=0)}close(){this.stopAmbience(),this.ctx.close()}}const yi=Math.PI/180,mu=s=>s in Le?Le[s].name:s in Pt?Pt[s].name:s==="fall"?"Sturz":s==="boom"?"Resonator":s;class K1{constructor(e,t,n,i="siel"){P(this,"canvas");P(this,"overlay");P(this,"octx");P(this,"renderer");P(this,"scene",new Ts);P(this,"camera");P(this,"composer",null);P(this,"bloom",null);P(this,"world");P(this,"mapView");P(this,"actors");P(this,"fx");P(this,"vm",new j1);P(this,"audio",null);P(this,"game",null);P(this,"bots",null);P(this,"me",null);P(this,"settings");P(this,"profile");P(this,"yaw",0);P(this,"pitch",0);P(this,"keys",new Set);P(this,"mouse",[!1,!1]);P(this,"mdx",0);P(this,"mdy",0);P(this,"pendingSlot",0);P(this,"nadeIdx",0);P(this,"lastSlot",2);P(this,"touch",{mx:0,my:0,fire:!1,alt:!1,jump:!1,crouch:!1,use:!1,reload:!1});P(this,"acc",0);P(this,"last",0);P(this,"raf",0);P(this,"running",!1);P(this,"paused",!1);P(this,"uiOpen",!1);P(this,"menuMode",!0);P(this,"timeScale",1);P(this,"frameT",0);P(this,"fps",0);P(this,"fpsAcc",0);P(this,"fpsN",0);P(this,"killfeed",[]);P(this,"radio",[]);P(this,"banner",null);P(this,"hitT",-9);P(this,"hitHead",!1);P(this,"hitKill",!1);P(this,"dmgDirs",[]);P(this,"shake",0);P(this,"spectate",-1);P(this,"xpGain",0);P(this,"sounds",[]);P(this,"autopilot",!1);P(this,"noclip",!1);P(this,"showNav",!1);P(this,"showHits",!1);P(this,"navMesh",null);P(this,"hitMarks",[]);P(this,"showcase",[]);P(this,"onLockChange",()=>{});P(this,"onAction",()=>{});P(this,"onMatchEnd",()=>{});P(this,"envMap",null);P(this,"spotted",new Map);P(this,"lastSpot",0);P(this,"mapId","siel");P(this,"sky",null);P(this,"envRT",null);P(this,"dyn",1);P(this,"dynLow",0);P(this,"dynBefore",0);P(this,"dynOff",!1);P(this,"handlers",[]);P(this,"gullT",0);P(this,"dripT",0);this.canvas=e,this.overlay=t,this.octx=t.getContext("2d"),this.settings=n,this.profile=Ti(),this.renderer=new lc({canvas:e,antialias:!0,powerPreference:"high-performance",stencil:!1}),this.renderer.outputColorSpace=Bt,this.renderer.toneMapping=Is,this.renderer.toneMappingExposure=1.05,this.renderer.shadowMap.enabled=n.quality>0,this.renderer.shadowMap.type=rr,this.camera=new mn(70,16/9,.05,900),this.camera.rotation.order="YXZ",this.world=new Nl(ka[i]()),this.mapId=i,this.buildSky(),this.mapView=new ou(this.world,this.scene,n.quality),this.actors=new W1(this.scene),this.fx=new X1(this.scene,this.world),this.fx.onShellBounce=(r,a,o)=>{var c;return(c=this.audio)==null?void 0:c.play("shell",{x:r,y:a,z:o,vol:.5,range:10,noOcclude:!0})},this.vm.setEnv(this.envMap),this.setupPost(),this.applySettings(n),this.buildShowcase(),this.bindInput(),this.resize()}setMap(e){if(e!==this.mapId){this.mapId=e,this.mapView.dispose(),this.world=new Nl(ka[e]()),this.fx.world=this.world,this.buildSky(),this.mapView=new ou(this.world,this.scene,this.settings.quality),this.mapView.sun.castShadow=this.settings.quality>0&&this.settings.shadows,this.navMesh&&(this.scene.remove(this.navMesh),this.navMesh=null,this.showNav=!1);for(const t of this.hitMarks.splice(0))this.scene.remove(t);this.vm.setEnv(this.envMap),this.placeShowcase(),ir.value=this.composer?1:0}}buildSky(){var o;const e=_a[this.mapId],t=c=>`vec3(${c.map(l=>l.toFixed(3)).join(",")})`;this.sky&&(this.scene.remove(this.sky),this.sky.geometry.dispose(),this.sky.material.dispose(),(o=this.envRT)==null||o.dispose()),ir.value=0;const n=new me(new xn(600,32,16),new dn({side:Jt,depthWrite:!1,uniforms:{uPost:ir,sun:{value:new k(...e.sun).normalize()}},vertexShader:"varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }",fragmentShader:`${bd} uniform vec3 sun; varying vec3 vD; void main(){ float h = clamp(vD.y, -0.2, 1.0); vec3 top = ${t(e.sky.top)}, mid = ${t(e.sky.mid)}, hor = ${t(e.sky.hor)}; vec3 c = mix(hor, mid, smoothstep(0.0,0.18,h)); c = mix(c, top, smoothstep(0.18,0.7,h)); float s = max(dot(normalize(vD), sun), 0.0); c += ${t(e.sky.glow)} * pow(s, 220.0) * 6.0 + vec3(1.0,0.5,0.25) * pow(s, 8.0) * 0.35; float cl = sin(vD.x*9.0+vD.z*5.0)*sin(vD.z*7.0-vD.x*3.0); c = mix(c, c*0.82, smoothstep(0.2,0.9,cl)*smoothstep(0.05,0.35,h)*0.6); gl_FragColor = vec4(npDisplay(c, 0.78 + 0.17 * smoothstep(0.985, 0.999, s)),1.0); }`}));n.frustumCulled=!1,this.scene.add(n),this.sky=n,this.scene.fog=new $l(...e.fog);const i=new ji(this.renderer),r=new Ts;r.add(n.clone());const a=new me(new pi(40,2,40),new Bi({color:3818054}));a.position.y=-12,r.add(a),this.envRT=i.fromScene(r,.02),this.envMap=this.envRT.texture,this.scene.environment=this.envMap,i.dispose()}setupPost(){if(this.composer&&(this.composer.dispose(),this.composer=null,this.bloom=null),ir.value=this.settings.quality<3?0:1,this.settings.quality<3)return;const e=this.renderer.getDrawingBufferSize(new ie),t=new pn(e.x,e.y,{samples:4,type:fn});this.composer=new c1(this.renderer,t),this.composer.addPass(new h1(this.scene,this.camera)),this.bloom=new Ns(new ie(e.x,e.y),.32,.45,.88),this.composer.addPass(this.bloom),this.composer.addPass(new v1)}buildShowcase(){const e=Il(0,0),t=Il(1,0);for(const n of[e,t])n.armR[0].rotation.x=.25,n.armL[0].rotation.x=.15,n.armL[0].rotation.z=-.12,n.armR[0].rotation.z=.12,this.scene.add(n.root),this.showcase.push(n.root);this.placeShowcase()}placeShowcase(){const e=_a[this.mapId].menu;[e.a,e.b].forEach(([t,n,i],r)=>{const a=this.showcase[r];a&&(a.position.set(t,0,n),a.rotation.y=i)})}adapt(){if(!this.settings.autoRes||this.dynOff||this.autopilot||!this.game||this.paused||document.hidden){this.dynLow=0;return}const e=this.settings.fpsCap>0?Math.min(45,this.settings.fpsCap*.8):45;if(this.dynLow=this.fps<e?this.dynLow+1:0,!(this.dynLow<6)){if(this.dynLow=0,this.dynBefore&&this.fps<this.dynBefore*1.06)this.dyn=Math.min(1,this.dyn/.8),this.dynOff=!0;else if(this.dyn>.52)this.dynBefore=this.fps,this.dyn=Math.max(.5,this.dyn*.8);else return;this.applyRes(),this.resize()}}applyRes(){const e=this.settings;this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,e.quality>=3?2:e.quality===2?1.5:1)*e.scale*this.dyn)}applySettings(e){var n;const t=this.settings.quality!==e.quality;this.settings=e,this.dyn=1,this.dynLow=this.dynBefore=0,this.dynOff=!1,this.applyRes(),this.renderer.shadowMap.enabled=e.quality>0&&e.shadows,this.mapView.sun.castShadow=e.quality>0&&e.shadows,(n=this.audio)==null||n.setVolumes(e.vol),this.actors.colorblind=e.colorblind,t&&this.setupPost(),this.resize()}resize(){var i;const e=this.canvas.clientWidth||window.innerWidth,t=this.canvas.clientHeight||window.innerHeight;this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.vm.resize(e/t);const n=Math.min(window.devicePixelRatio||1,2);if(this.overlay.width=e*n,this.overlay.height=t*n,this.octx.setTransform(n,0,0,n,0,0),this.composer){const r=this.renderer.getDrawingBufferSize(new ie);this.composer.setPixelRatio(this.renderer.getPixelRatio()),this.composer.setSize(e,t),(i=this.bloom)==null||i.setSize(r.x,r.y)}}ensureAudio(){this.audio||(this.audio=new $1(this.settings.vol),this.audio.occlude=(e,t,n)=>{const i=this.camera.position;return!this.world.los(i.x,i.y,i.z,e,t,n,!1)},this.audio.startAmbience()),this.audio.resume()}startLoop(){if(this.running)return;this.running=!0,this.last=performance.now();const e=t=>{this.raf=requestAnimationFrame(e),this.frame(t)};this.raf=requestAnimationFrame(e)}startMatch(e,t){var n;this.actors.clear();for(const i of this.showcase)i.visible=!1;if(this.setMap(e.mode==="train"?"siel":e.map??"siel"),this.game=new t1({...e,level:t}),this.bots=e.mode==="train"?null:new _1(this.game,t),this.me=this.game.human(),this.me){this.me.skins={...this.skinMap()};for(const i of[this.me.primary,this.me.secondary])i&&(i.skin=this.me.skins[i.id]??0)}this.world=this.game.world,this.fx.world=this.world,this.menuMode=!1,this.killfeed=[],this.radio=[],this.banner=null,this.xpGain=0,this.spectate=-1,this.me&&(this.yaw=this.me.yaw,this.pitch=0,this.vm.setLook(this.game.side(this.me),this.profile.glove,this.profile.knife)),this.ensureAudio(),(n=this.audio)==null||n.playMusic(""),this.paused=!1}enableAutopilot(){!this.me||!this.bots||(this.autopilot=!0,this.me.bot=!0,this.bots.addBrain(this.me))}toMenu(){var e;this.game=null,this.bots=null,this.me=null,this.menuMode=!0,this.actors.clear();for(const t of this.showcase)t.visible=!0;(e=this.audio)==null||e.playMusic("menu"),document.pointerLockElement&&document.exitPointerLock()}destroy(){var e,t;cancelAnimationFrame(this.raf),this.running=!1,this.unbind(),(e=this.audio)==null||e.close(),this.renderer.dispose(),(t=this.composer)==null||t.dispose()}skinMap(){const e={};for(const[t,n]of Object.entries(this.profile.equipped))e[t]=n;return e}refreshProfile(){this.profile=Ti(),this.me&&(this.me.skins=this.skinMap())}on(e,t,n,i){e.addEventListener(t,n,i),this.handlers.push([e,t,n])}unbind(){for(const[e,t,n]of this.handlers)e.removeEventListener(t,n);this.handlers=[]}locked(){return document.pointerLockElement===this.canvas}lock(){if(this.menuMode||this.uiOpen)return;const e=this.canvas;try{const t=e.requestPointerLock({unadjustedMovement:!0});t&&"catch"in t&&t.catch(()=>{try{this.canvas.requestPointerLock()}catch{}})}catch{try{this.canvas.requestPointerLock()}catch{}}}act(e){const t=this.settings.keys;return Object.keys(t).find(n=>t[n]===e)}bindInput(){this.on(window,"resize",()=>this.resize()),this.on(document,"pointerlockchange",()=>this.onLockChange(this.locked())),this.on(document,"mousemove",(e=>{var a;if(!this.locked()||this.paused)return;const t=(a=this.me)==null?void 0:a.gun(),n=!!(t&&Le[t.id].scope&&this.mouse[1]),i=n?(Le[t.id].scope??90)/this.settings.fov:1,r=this.settings.sens*.0011*i;this.yaw-=e.movementX*r,this.pitch-=e.movementY*r*(this.settings.invertY?-1:1),this.pitch=Math.max(-1.5,Math.min(1.5,this.pitch)),this.mdx+=e.movementX,this.mdy+=e.movementY})),this.on(this.canvas,"mousedown",(e=>{if(this.ensureAudio(),!this.locked()){this.lock();return}e.button===0&&(this.mouse[0]=!0),e.button===2&&(this.mouse[1]=!0),this.me&&!this.me.alive&&e.button===0&&this.nextSpectate()})),this.on(window,"mouseup",(e=>{e.button===0&&(this.mouse[0]=!1),e.button===2&&(this.mouse[1]=!1)})),this.on(this.canvas,"contextmenu",e=>e.preventDefault()),this.on(this.canvas,"wheel",(e=>{if(!this.locked()||!this.me)return;const t=[1,2,3,4].filter(i=>i===1?!!this.me.primary:i===2?!!this.me.secondary:i===4?this.me.nades.length>0:!0),n=t.indexOf(this.me.slot);this.pendingSlot=t[(n+(e.deltaY>0?1:t.length-1))%t.length]??2}),{passive:!0}),this.on(window,"keydown",(e=>{if(this.menuMode)return;const t=this.act(e.code);if((e.code==="Tab"||e.code==="Space"||this.locked()&&t)&&e.preventDefault(),!e.repeat){if(t==="buy"){this.onAction("buy");return}if(t==="score"){this.onAction("score");return}if(!this.uiOpen&&(this.keys.add(e.code),!!this.me)){if(t==="s1"&&(this.pendingSlot=1),t==="s2"&&(this.pendingSlot=2),t==="s3"&&(this.pendingSlot=3),t==="s5"&&(this.pendingSlot=5),t==="s4"&&this.me.nades.length){const n=[...new Set(this.me.nades)];this.nadeIdx=this.me.slot===4?(n.indexOf(this.me.nade??n[0])+1)%n.length:0,this.pendingSlot=4,this.me.input.nade=n[this.nadeIdx]}t==="last"&&(this.pendingSlot=this.lastSlot),t==="jump"&&!this.me.alive&&this.nextSpectate()}}})),this.on(window,"keyup",(e=>{this.keys.delete(e.code),this.act(e.code)==="score"&&this.onAction("scoreUp")})),this.on(window,"blur",()=>{this.keys.clear(),this.mouse=[!1,!1]})}held(e){return this.keys.has(this.settings.keys[e])}buildInput(){const e=this.me,t=_r(),n=this.uiOpen||this.paused;return t.yaw=this.yaw,t.pitch=this.pitch,t.nade=e.input.nade,n||(t.fwd=(this.held("fwd")?1:0)-(this.held("back")?1:0)-this.touch.my,t.right=(this.held("right")?1:0)-(this.held("left")?1:0)+this.touch.mx,t.fwd=Math.max(-1,Math.min(1,t.fwd)),t.right=Math.max(-1,Math.min(1,t.right)),t.jump=this.held("jump")||this.touch.jump,t.crouch=this.held("crouch")||this.touch.crouch,t.walk=this.held("walk"),t.fire=this.mouse[0]||this.touch.fire,t.alt=this.mouse[1]||this.touch.alt,t.reload=this.held("reload")||this.touch.reload,t.use=this.held("use")||this.touch.use,t.drop=this.held("drop"),t.inspect=this.held("inspect")),this.pendingSlot&&(this.pendingSlot!==e.slot&&(this.lastSlot=e.slot),t.slot=this.pendingSlot,this.pendingSlot=0),t}nextSpectate(){const e=this.game;if(!e||!this.me)return;const t=e.players.filter(i=>i.alive&&!i.dummy&&(e.cfg.mode==="dm"?i!==this.me:i.squad===this.me.squad));if(!t.length){this.spectate=-1;return}const n=t.findIndex(i=>i.id===this.spectate);this.spectate=t[(n+1)%t.length].id}frame(e){var r,a,o,c,l,h,d;let t=Math.min(.1,(e-this.last)/1e3);if(this.settings.fpsCap>0&&t<1/this.settings.fpsCap-.002)return;this.last=e,this.fpsAcc+=t,this.fpsN++,this.fpsAcc>.5&&(this.fps=Math.round(this.fpsN/this.fpsAcc),this.fpsAcc=0,this.fpsN=0,this.adapt());const n=this.game;if(this.frameT+=t,n&&!this.paused){this.acc+=t*this.timeScale;let u=0;for(;this.acc>=qt.tick&&u++<12*Math.max(1,this.timeScale);){this.me&&!this.autopilot&&(this.me.input=this.buildInput(),this.noclip&&this.noclipMove(this.me));const f=(r=this.me)==null?void 0:r.alive;(a=this.bots)==null||a.update(),n.step(),(o=this.me)!=null&&o.alive&&!f&&(this.yaw=this.me.yaw,this.pitch=0),this.autopilot&&this.me&&(this.yaw=this.me.yaw,this.pitch=this.me.pitch),this.acc-=qt.tick,this.handleEvents(n)}this.acc>qt.tick*4&&(this.acc=0)}const i=n?Math.min(1,this.acc/qt.tick):0;if(this.updateCamera(t,i),n&&(this.actors.update(n,i,t,((c=this.viewer())==null?void 0:c.id)===((l=this.me)==null?void 0:l.id)&&((h=this.me)!=null&&h.alive)?this.me.id:-1,this.frameT),this.updateSpotted(n)),this.mapView.update(this.frameT,n?n.floodLevel:-9),this.fx.update(t,n,n?n.time:this.frameT,this.camera.position),Td(this.frameT),this.me&&n){const u=this.isScoped();this.vm.update(this.me,n,t,this.mdx,this.mdy,this.settings.bob,u||this.spectating())}else this.vm.root.visible=!1;if(this.mdx=0,this.mdy=0,this.render(),this.drawOverlay(),this.audio&&n){const u=this.camera.position;this.audio.setListener(u.x,u.y,u.z,this.camera.rotation.y);const f=this.world.zoneName(u.x,u.z);this.audio.indoor=/halle|haus|Unterf|leitung/i.test(f)?.7:.25,this.ambientSounds(n)}for(const u of this.sounds)n&&n.time>=u.at&&((d=this.audio)==null||d.play(u.key,{vol:.8}),u.at=1/0);this.sounds=this.sounds.filter(u=>u.at!==1/0)}ambientSounds(e){if(!this.audio)return;const t=this.camera.position;this.frameT>this.gullT&&(this.gullT=this.frameT+6+Math.random()*10,this.audio.play("gull",{x:t.x+(Math.random()-.5)*40,y:12,z:t.z+(Math.random()-.5)*40,vol:.6,range:90,noOcclude:!0,verb:.2})),this.frameT>this.dripT&&(this.dripT=this.frameT+.6+Math.random()*2,this.audio.indoor>.5&&this.audio.play("drip",{x:t.x+(Math.random()-.5)*8,y:3,z:t.z+(Math.random()-.5)*8,vol:.5,range:15,verb:.6}));const n=e.phase==="live"?e.phaseEnd-e.time:e.phase==="planted"?e.res.fuseEnd-e.time:99;this.audio.playMusic(n<10&&e.cfg.mode!=="dm"&&e.cfg.mode!=="train"?"tense":"")}noclipMove(e){const t=e.input,n=12*qt.tick,i=Math.cos(this.pitch);e.x+=(-Math.sin(this.yaw)*i*t.fwd+Math.cos(this.yaw)*t.right)*n,e.z+=(-Math.cos(this.yaw)*i*t.fwd-Math.sin(this.yaw)*t.right)*n,e.y+=Math.sin(this.pitch)*t.fwd*n+(t.jump?n:0)-(t.crouch?n:0),e.vx=e.vz=e.vy=0,t.fwd=0,t.right=0,t.jump=!1}isScoped(){var t,n;const e=(t=this.me)==null?void 0:t.gun();return!!((n=this.me)!=null&&n.alive&&e&&Le[e.id].scope&&this.me.input.alt&&!this.me.reloading&&this.me.slot===1)}spectating(){return!!this.me&&!this.me.alive&&this.spectate>=0}viewer(){if(!this.me)return null;if(this.me.alive||!this.game)return this.me;const e=this.game.byId(this.spectate);return!e||!e.alive?(this.nextSpectate(),this.game.byId(this.spectate)??this.me):e}updateCamera(e,t){const n=this.camera;if(this.menuMode||!this.game||!this.me){const y=this.frameT*.06,b=_a[this.mapId].menu;n.position.set(b.cam[0]+Math.sin(y)*1.1,b.cam[1]+Math.sin(y*1.7)*.06,b.cam[2]+Math.cos(y)*.3),n.lookAt(b.at[0]+Math.sin(y*.7)*.3,b.at[1],b.at[2]);const v=n.aspect<1?62:46;n.fov!==v&&(n.fov=v,n.updateProjectionMatrix());return}const i=this.viewer(),r=(y,b)=>y+(b-y)*t,a=r(i.px,i.x),o=r(i.py,i.y),c=r(i.pz,i.z),l=o+(i.eye-i.y);this.shake=Math.max(0,this.shake-e*2.2);const h=this.shake*this.shake*.06;if(i===this.me&&this.me.alive){n.position.set(a+(Math.random()-.5)*h,l+(Math.random()-.5)*h,c+(Math.random()-.5)*h),n.rotation.set(this.pitch+this.me.punchP*yi*.9,this.yaw-this.me.punchY*yi*.9,0);const y=this.me.gun(),b=this.isScoped()&&y?Le[y.id].scope:this.settings.fov,v=2*Math.atan(Math.tan(b*yi/2)/Math.max(1,n.aspect))/yi,S=Math.max(30,Math.min(100,v*(n.aspect<1?1.25:1)));Math.abs(n.fov-S)>.01&&(n.fov+=(S-n.fov)*Math.min(1,e*18),Math.abs(n.fov-S)<.2&&(n.fov=S),n.updateProjectionMatrix()),this.vm.camera.fov=56;return}if(!this.me.alive&&i===this.me){n.position.set(a+1.6,o+2.6,c+1.6),n.lookAt(a,o+.4,c);return}const d=i.yaw,u=i.pitch*.6,f=2.4,p=Math.cos(u),x=Math.sin(d)*p*f,m=Math.cos(d)*p*f,g=-Math.sin(u)*f+.45,M=this.world.trace(a,l,c,x/f,g/f,m/f,f+.3),w=Math.max(.2,Math.min(1,(M.dist-.3)/f));n.position.set(a+x*w,l+g*w,c+m*w),n.rotation.set(u*.9,d,0);const _=2*Math.atan(Math.tan(this.settings.fov*yi/2)/Math.max(1,n.aspect))/yi;Math.abs(n.fov-_)>.1&&(n.fov=_,n.updateProjectionMatrix())}render(){const e=this.renderer;e.autoClear=!0,this.composer?this.composer.render():e.render(this.scene,this.camera),this.vm.root.visible&&(e.autoClear=!1,e.clearDepth(),e.render(this.vm.scene,this.vm.camera),e.autoClear=!0)}updateSpotted(e){if(!(!this.me||e.time-this.lastSpot<.15)){this.lastSpot=e.time;for(const t of e.players)!t.alive||!e.enemies(this.me,t)||e.players.some(n=>n.alive&&!e.enemies(this.me,n)&&!n.dummy&&e.canSee(n,t,.2))&&this.spotted.set(t.id,e.time)}}handleEvents(e){const t=this.me,n=this.audio,i=this.camera.position;for(const r of e.events)this.onEvent(r,e,t,n,i);e.events.length=0}onEvent(e,t,n,i,r){var c;const a=l=>n!==null&&l===n.id,o=l=>{const h=t.byId(l);return!!(n&&h&&t.enemies(n,h))};switch(e.t){case"shot":{if(e.id===-1){this.fx.impact(e.ex,e.ey,e.ez,e.nx,e.ny,e.nz,e.mat??"concrete");break}const l=t.byId(e.id);if(!l)break;const h=a(e.id)&&n.alive&&this.viewer()===n;let d,u,f;if(h){const p=new k(.13,-.11,-.7).applyEuler(this.camera.rotation);d=r.x+p.x,u=r.y+p.y,f=r.z+p.z,(Le[e.w].pellets===1||Math.random()<.5)&&this.vm.onFire(l,e.w),i==null||i.shot(e.w,e.x,e.y,e.z,!0);const x=new k(.18,-.12,-.35).applyEuler(this.camera.rotation),m=new k(1,0,0).applyEuler(this.camera.rotation);Le[e.w].kind!=="shotgun"&&Le[e.w].kind!=="knife"&&this.fx.shell(r.x+x.x,r.y+x.y,r.z+x.z,m.x,m.z)}else{const p=-Math.sin(l.yaw),x=-Math.cos(l.yaw);d=l.x+p*.75+Math.cos(l.yaw)*.18,u=l.eye-.18,f=l.z+x*.75-Math.sin(l.yaw)*.18,e.silent||this.fx.muzzle(d,u,f,Le[e.w].kind==="sniper"?1.6:1),i==null||i.shot(e.w,e.x,e.y,e.z,!1)}Le[e.w].kind!=="knife"&&(Math.random()<.55||!h)&&this.fx.tracer(d,u,f,e.ex,e.ey,e.ez),e.mat&&(this.fx.impact(e.ex,e.ey,e.ez,e.nx,e.ny,e.nz,e.mat),Math.random()<.6&&(i==null||i.play(`imp:${e.mat}`,{x:e.ex,y:e.ey,z:e.ez,vol:.7,range:25}))),this.showHits&&this.markHit(e.ex,e.ey,e.ez);break}case"hit":{if(a(e.attacker)&&(this.hitT=t.time,this.hitHead=e.zone==="head",this.hitKill=e.killed,i==null||i.play(e.zone==="head"?"head":"hit",{vol:e.zone==="head"?.8:.5})),a(e.victim)){const l=t.byId(e.attacker);l&&this.dmgDirs.push({a:Math.atan2(-(l.x-n.x),-(l.z-n.z)),t:t.time}),i==null||i.play("hurt",{vol:.6}),this.shake=Math.min(1,this.shake+.35)}this.actors.onHit(e.victim);break}case"kill":{const l=t.byId(e.killer),h=t.byId(e.victim);this.killfeed.unshift({t:t.time,killer:l?l.name:"",kTeam:l?t.side(l):-1,victim:h.name,vTeam:t.side(h),w:e.w,head:e.head,wall:e.wall,me:a(e.killer)||a(e.victim)}),this.killfeed=this.killfeed.slice(0,6),a(e.killer)&&e.killer!==e.victim&&(i==null||i.play("kill",{vol:.5}),this.xpGain+=20),l?this.actors.onKill(e.victim,l.x,l.z):this.actors.onKill(e.victim,h.x+1,h.z),a(e.victim)&&(this.spectate=-1,setTimeout(()=>this.nextSpectate(),2200));break}case"step":{a(e.id)?i==null||i.step(e.mat,e.x,e.y,e.z,!0,!1):i==null||i.step(e.mat,e.x,e.y+.1,e.z,!1,o(e.id)),e.mat==="water"&&this.fx.burst(e.x,e.y+.4,e.z,3,"water",1,.25,.5,1.5);break}case"jump":a(e.id)&&(i==null||i.play("jump",{vol:.4}));break;case"land":if(a(e.id))this.vm.onLand(e.hard??0),(e.hard??0)>.8&&(i==null||i.play("jump",{vol:.6,rate:.8}));else if((e.hard??0)>1.2){const l=t.byId(e.id);l&&(i==null||i.play("jump",{x:l.x,y:l.y,z:l.z,vol:1.2,range:18}))}break;case"reload":{const l=t.byId(e.id);if(!l||!e.w)break;const h=Le[e.w],d=(((c=l.gun())==null?void 0:c.ammo)??1)===0;a(e.id)?h.shellReload?this.sounds.push({at:t.time+h.reload*.8,key:"magin"}):(this.sounds.push({at:t.time+h.reload*.25,key:"magout"},{at:t.time+h.reload*h.reloadAt,key:"magin"}),d&&this.sounds.push({at:t.time+h.reload*.9,key:"bolt"})):i==null||i.play("magout",{x:l.x,y:l.eye,z:l.z,vol:1.2,range:10});break}case"draw":a(e.id)&&(i==null||i.play("draw",{vol:.5}));break;case"empty":a(e.id)&&(i==null||i.play("empty",{vol:.7}));break;case"knife":{const l=t.byId(e.id);a(e.id)?(this.vm.onKnife(!!e.hard),i==null||i.play("swish",{vol:.6})):l&&(i==null||i.play("swish",{x:l.x,y:l.eye,z:l.z,range:12}));break}case"throw":{const l=t.byId(e.id);a(e.id)?(this.vm.onThrow(),i==null||i.play("throw",{vol:.6})):l&&(i==null||i.play("throw",{x:l.x,y:l.eye,z:l.z,range:15}));break}case"bounce":i==null||i.play("bounce",{x:e.x,y:e.y,z:e.z,vol:.8,range:22});break;case"pop":{if(i==null||i.nade(e.kind,e.x,e.y,e.z),e.kind==="spreng"){this.fx.boom(e.x,e.y,e.z,!1);const l=Math.hypot(r.x-e.x,r.z-e.z);this.shake=Math.min(1,this.shake+Math.max(0,1-l/18))}else e.kind==="blitz"?(this.fx.spark(e.x,e.y+.2,e.z,30,6),this.fx.boom(e.x,e.y,e.z,!1)):e.kind==="nebel"?this.fx.burst(e.x,e.y+.3,e.z,18,"smoke",2,1.4,1.6,.6):e.kind==="brand"&&(this.fx.burst(e.x,e.y+.3,e.z,14,"metal",2.5,.5,.6,.8),i==null||i.play("fire",{x:e.x,y:e.y,z:e.z,vol:1.2,range:25}));break}case"flash":a(e.id)&&(i==null||i.play("ring",{vol:.5*e.power}));break;case"plantStart":if(o(e.id)===!1||!n)break;break;case"plant":{i==null||i.play("beep",{vol:.8}),this.banner={t:t.time,title:this.L(`Resonator angebracht – ${e.site}`,`Resonator planted – ${e.site}`),sub:this.L("40 Sekunden bis zur Überlastung","40 seconds until overload"),tone:"info"},n&&!a(e.id)&&(this.xpGain+=0),a(e.id)&&(this.xpGain+=25);break}case"defused":{i==null||i.play("defuse",{vol:.8}),a(e.id)&&(this.xpGain+=25);break}case"boom":{this.fx.boom(e.x,e.y,e.z,!0),i==null||i.play("boom",{x:e.x,y:e.y,z:e.z,vol:3,range:200,noOcclude:!0,verb:.8}),this.shake=1;break}case"beep":{i==null||i.play("beep",{x:e.x,y:e.y+.3,z:e.z,vol:1.6,range:35,noOcclude:!0}),this.actors.beep();break}case"round":{const l=n?e.winner===n.squad:e.side===0,h={elim:this.L("Alle Gegner ausgeschaltet","All enemies eliminated"),time:this.L("Zeit abgelaufen","Time ran out"),boom:this.L("Resonator ausgelöst","Resonator triggered"),defuse:this.L("Resonator abgeschaltet","Resonator shut down")}[e.reason],d=t.byId(e.mvp);this.banner={t:t.time,title:e.side===0?this.L("Deichwacht gewinnt die Runde","Dyke Watch wins the round"):this.L("Brandung gewinnt die Runde","Breakers win the round"),sub:`${h}${d?` · ${this.L("Wichtigster Spieler","MVP")}: ${d.name}`:""}`,tone:l?"win":"loss"},i==null||i.sting(l?"win":"loss"),l&&(this.xpGain+=30);break}case"phase":e.phase==="buy"&&this.me&&(this.yaw=this.me.yaw,this.pitch=0),e.phase==="live"&&t.cfg.mode!=="dm"&&t.cfg.mode!=="train"&&(i==null||i.sting("start"),this.banner=null),e.phase==="buy"&&(this.banner={t:t.time,title:this.L(`Runde ${t.round}`,`Round ${t.round}`),sub:n?t.side(n)===0?this.L("Deichwacht · Verteidigt die Pumpstationen","Dyke Watch · Defend the pump stations"):this.L("Brandung · Bringt den Resonator an A oder B an","Breakers · Plant the resonator at A or B"):"",tone:"info"});break;case"half":this.radio.unshift({t:t.time,who:"",text:this.L("Seitenwechsel!","Switching sides!"),team:!1}),n&&this.vm.setLook(t.side(n),this.profile.glove,this.profile.knife);break;case"overtime":this.radio.unshift({t:t.time,who:"",text:this.L("Verlängerung! Jeder startet mit 10 000.","Overtime! Everyone starts with 10,000."),team:!1});break;case"matchEnd":{this.xpGain+=150,n&&t.score[n.squad]>t.score[1-n.squad]&&(this.xpGain+=150),this.commitXp(),document.pointerLockElement&&document.exitPointerLock(),setTimeout(()=>this.onMatchEnd(),1500);break}case"radio":{const l=t.byId(e.id);if(!l||n&&(t.cfg.mode==="dm"||l.squad!==n.squad)&&e.text.indexOf("Gegner")<0&&!/ausgeschaltet|abgeschaltet|ausgelöst|hält/.test(e.text))break;this.radio.unshift({t:t.time,who:l.name,text:this.L(e.text,e.en),team:!0}),this.radio=this.radio.slice(0,5);break}case"buy":a(e.id)&&(i==null||i.play("buy",{vol:.5}));break;case"decoy":i==null||i.shot(e.w,e.x,e.y,e.z,!1);break;case"pickup":a(e.id)&&(i==null||i.play("draw",{vol:.6}));break}}L(e,t){return this.settings.lang==="en"?t:e}commitXp(){this.xpGain>0&&(this.profile=Ti(),this.profile.xp+=this.xpGain,Rd(this.profile),this.xpGain=0)}markHit(e,t,n){const i=new me(new xn(.04,6,4),new Bi({color:16724016}));i.position.set(e,t,n),this.scene.add(i),this.hitMarks.push(i),this.hitMarks.length>80&&this.scene.remove(this.hitMarks.shift())}command(e){const[t,...n]=e.trim().split(/\s+/),i=this.game,r=this.me;if(!i||!r)return"Kein Spiel aktiv.";switch(t){case"money":return r.money=Math.min(16e3,Number(n[0]??16e3)),`Geld: ${r.money}`;case"noclip":return this.noclip=!this.noclip,`noclip ${this.noclip?"an":"aus"}`;case"give":{const a=n[0];if(!(a in Le))return`Unbekannt. Waffen: ${Object.keys(Le).join(", ")}`;const o=i.newGun(a,r);return Le[a].slot==="primary"?r.primary=o:r.secondary=o,`${Le[a].name} erhalten`}case"bot_add":{const a=i.addBot(n[0]==="dw"?0:1);return a&&this.bots&&this.bots.addBrain(a),a?`${a.name} hinzugefügt`:"Kein Platz"}case"bot_kick":{const a=i.kickBot();return a&&this.bots&&this.bots.brains.delete(a.id),a?`${a.name} entfernt`:"Kein Bot"}case"round_restart":return i.restartRound(),"Runde neu gestartet";case"show_hits":if(this.showHits=!this.showHits,!this.showHits){for(const a of this.hitMarks)this.scene.remove(a);this.hitMarks=[]}return`show_hits ${this.showHits?"an":"aus"}`;case"show_nav":return this.toggleNav(),`show_nav ${this.showNav?"an":"aus"}`;case"timescale":return this.timeScale=Math.max(.1,Math.min(20,Number(n[0]??1))),`Zeitraffer ×${this.timeScale}`;default:return"Befehle: bot_add [dw|br], bot_kick, money <n>, noclip, give <waffe>, round_restart, show_nav, show_hits, timescale <x>"}}toggleNav(){if(this.showNav=!this.showNav,this.navMesh&&(this.scene.remove(this.navMesh),this.navMesh=null),!this.showNav)return;const e=this.world,t=[];for(let i=0;i<e.d;i++)for(let r=0;r<e.w;r++)e.walkable(r,i)&&t.push(r+.5,e.m.cells[i*e.w+r].top+.05,i+.5);const n=new Et;if(n.setAttribute("position",new et(t,3)),this.navMesh=new er(n,new ec({color:4259728,size:.25})),this.scene.add(this.navMesh),this.me){const i=Md(e,this.me.x,this.me.z,e.m.sites[1].center.x,e.m.sites[1].center.z);if(i){const r=new Et().setFromPoints(i.map(a=>new k(a.x,.3,a.z)));this.navMesh.add(new Qf(r,new Wu({color:16764992})))}}}drawOverlay(){const e=this.octx,t=this.overlay.width/Math.min(window.devicePixelRatio||1,2),n=this.overlay.height/Math.min(window.devicePixelRatio||1,2);e.clearRect(0,0,t,n);const i=this.game,r=this.me;if(!i||!r||this.menuMode)return;const a=t/2,o=n/2,c=this.viewer(),l=this.fx.smokeAt(i,this.camera.position.x,this.camera.position.y,this.camera.position.z);if(l>0&&(e.fillStyle=`rgba(200,204,206,${Math.min(.97,l)})`,e.fillRect(0,0,t,n)),this.isScoped()){const u=Math.min(t,n)*.46;e.fillStyle="#050607",e.beginPath(),e.rect(0,0,t,n),e.arc(a,o,u,0,Math.PI*2,!0),e.fill(),e.strokeStyle="rgba(0,0,0,0.9)",e.lineWidth=1.5,e.beginPath(),e.moveTo(a-u,o),e.lineTo(a+u,o),e.moveTo(a,o-u),e.lineTo(a,o+u),e.stroke(),e.fillStyle="rgba(242,194,48,0.9)";for(let f=1;f<6;f++)e.fillRect(a-4,o+f*u*.09,8,1.5)}else r.alive&&c===r&&r.slot!==4&&r.slot!==5&&this.drawCrosshair(e,a,o,r);const h=i.time-this.hitT;if(h<.25&&r.alive){const u=1-h/.25,f=6+(this.hitKill?4:0);e.strokeStyle=this.hitKill?`rgba(255,70,60,${u})`:this.hitHead?`rgba(255,214,90,${u})`:`rgba(255,255,255,${u})`,e.lineWidth=2,e.beginPath();for(const[p,x]of[[-1,-1],[1,-1],[-1,1],[1,1]])e.moveTo(a+p*5,o+x*5),e.lineTo(a+p*(5+f),o+x*(5+f));e.stroke()}this.dmgDirs=this.dmgDirs.filter(u=>i.time-u.t<1.4);for(const u of this.dmgDirs){const f=u.a-this.yaw,p=1-(i.time-u.t)/1.4;e.strokeStyle=`rgba(230,60,40,${p*.85})`,e.lineWidth=6,e.beginPath(),e.arc(a,o,Math.min(t,n)*.18,-Math.PI/2-f-.28,-Math.PI/2-f+.28),e.stroke()}const d=new k;for(const u of i.players){if(!u.alive||u===c||u.dummy||i.enemies(r,u)||(d.set(u.x,u.y+u.height+.35,u.z).project(this.camera),d.z>1||Math.abs(d.x)>1||Math.abs(d.y)>1))continue;const f=(d.x*.5+.5)*t,p=(-d.y*.5+.5)*n,x=i.side(u)===0?"#3fd0dc":"#ff8a5c";e.fillStyle=x,e.beginPath(),e.moveTo(f-5,p-6),e.lineTo(f+5,p-6),e.lineTo(f,p),e.fill(),e.font="600 11px system-ui, sans-serif",e.textAlign="center",e.fillStyle="rgba(230,240,240,0.85)",e.fillText(u.name,f,p-9)}if(i.res.state==="planted"&&(d.set(i.res.x,i.res.y+.6,i.res.z).project(this.camera),d.z<1)){const u=(d.x*.5+.5)*t,f=(-d.y*.5+.5)*n;Math.abs(d.x)<1&&Math.abs(d.y)<1&&(e.strokeStyle="#5fd6ff",e.lineWidth=2,e.beginPath(),e.arc(u,f,9+Math.sin(i.time*8)*2,0,Math.PI*2),e.stroke())}if(i.cfg.mode==="train"&&r.slot===4&&r.alive){const u=r.input.fire&&r.input.alt?.62:r.input.alt?.33:1,f=i.predictThrow(r,u);e.strokeStyle="rgba(242,194,48,0.85)",e.lineWidth=2,e.setLineDash([6,5]),e.beginPath();let p=!1;for(const[x,m,g]of f){if(d.set(x,m,g).project(this.camera),d.z>1){p=!1;continue}const M=(d.x*.5+.5)*t,w=(-d.y*.5+.5)*n;p?e.lineTo(M,w):(e.moveTo(M,w),p=!0)}e.stroke(),e.setLineDash([])}if(this.drawMinimap(e,t,n,i,r),r.alive&&i.time<r.flashEnd){const u=(r.flashEnd-i.time)/Math.max(.01,r.flashEnd-r.flashStart),f=Math.min(1,u*1.6)*Math.min(1,r.flashPower*1.3);e.fillStyle=`rgba(255,255,250,${f})`,e.fillRect(0,0,t,n)}}drawCrosshair(e,t,n,i){const r=this.settings.crosshair,a=i.gun();if(!a)return;const o=this.settings.crosshair.dynamic?Math.min(40,this.game.inaccuracy(i)*3.2):0,c=r.gap+o,l=r.size,h=r.thick;e.globalAlpha=r.alpha;const d=(u,f,p,x)=>{r.outline&&(e.fillStyle="rgba(0,0,0,0.85)",e.fillRect(u-1,f-1,p+2,x+2)),e.fillStyle=r.color,e.fillRect(u,f,p,x)};if(Le[a.id].kind!=="knife"&&(d(t-c-l,n-h/2,l,h),d(t+c,n-h/2,l,h),d(t-h/2,n-c-l,h,l),d(t-h/2,n+c,h,l)),(r.dot||Le[a.id].kind==="knife")&&d(t-h/2,n-h/2,h,h),this.settings.showSpread){const u=Math.tan(this.game.inaccuracy(i)*yi)/Math.tan(this.camera.fov*yi/2)*(this.overlay.clientHeight/2);e.strokeStyle="rgba(255,255,255,0.35)",e.lineWidth=1,e.beginPath(),e.arc(t,n,u,0,Math.PI*2),e.stroke()}e.globalAlpha=1}drawMinimap(e,t,n,i,r){const a=t<600?96:Math.min(210,Math.max(120,Math.min(t,n)*.24)),o=14,c=14,l=this.viewer(),h=2.6,d=this.mapView.minimap;e.save(),e.beginPath(),e.arc(o+a/2,c+a/2,a/2,0,Math.PI*2),e.fillStyle="rgba(6,22,26,0.78)",e.fill(),e.clip(),e.translate(o+a/2,c+a/2),e.rotate(this.yaw),e.scale(h/3*1,h/3*1);const u=(r.alive?r.x:l.x)*3,f=(r.alive?r.z:l.z)*3;e.drawImage(d,-u,-f);const p=(x,m,g,M,w=!1)=>{e.beginPath(),e.arc(x*3-u,m*3-f,M,0,Math.PI*2),e.fillStyle=g,e.fill(),w&&(e.strokeStyle="#fff",e.lineWidth=2,e.stroke())};for(const x of i.players){if(!x.alive||x.dummy&&i.cfg.mode!=="train")continue;const m=!i.enemies(r,x),g=(this.spotted.get(x.id)??-9)>i.time-.6;x!==r&&(!m&&!g||p(x.x,x.z,m?i.side(x)===0?"#3fd0dc":"#ff8a5c":this.settings.colorblind?"#ffffff":"#ff3b30",6,!m))}(i.res.state==="planted"||i.res.state==="dropped"||i.res.state==="carried"&&i.side(r)===1)&&p(i.res.x,i.res.z,"#5fd6ff",5,!0),e.restore(),e.save(),e.translate(o+a/2,c+a/2),e.fillStyle="#f2c230",e.beginPath(),e.moveTo(0,-9),e.lineTo(6,6),e.lineTo(0,3),e.lineTo(-6,6),e.closePath(),e.fill(),e.restore(),e.strokeStyle="rgba(242,194,48,0.55)",e.lineWidth=2,e.beginPath(),e.arc(o+a/2,c+a/2,a/2,0,Math.PI*2),e.stroke(),e.strokeStyle="rgba(242,194,48,0.35)",e.lineWidth=1;for(let x=0;x<36;x++){const m=x*Math.PI/18+this.yaw,g=a/2-(x%9===0?9:4);e.beginPath(),e.moveTo(o+a/2+Math.sin(m)*g,c+a/2-Math.cos(m)*g),e.lineTo(o+a/2+Math.sin(m)*(a/2),c+a/2-Math.cos(m)*(a/2)),e.stroke()}}hud(){const e=this.game,t=this.me;if(!e||!t)return null;const n=this.viewer(),i=n.gun(),r=i?Le[i.id]:null,a=e.phase==="buy"||e.phase==="live"?e.phaseEnd-e.time:e.phase==="planted"?e.res.fuseEnd-e.time:e.phase==="end"?e.phaseEnd-e.time:0,o=e.world.m.floodTop,c=e.floodLevel<-2?0:Math.max(0,Math.min(1,(e.floodLevel-(o-.5))/.5)),l=e.side(t);return{mode:e.cfg.mode,phase:e.phase,left:Math.max(0,a),round:e.round,score:[e.score[t.squad],e.score[1-t.squad]],mySide:l,aliveMine:e.players.filter(h=>h.alive&&h.squad===t.squad&&!h.dummy).length,aliveEnemy:e.players.filter(h=>h.alive&&h.squad!==t.squad&&!h.dummy).length,hp:Math.max(0,Math.round(n.hp)),armor:Math.round(n.armor),helmet:n.helmet,kit:n.kit,money:t.money,name:n.name,spectating:n!==t,alive:t.alive,weapon:r?r.name:n.slot===4?n.nade?Pt[n.nade].name:"":n.slot===5?"Resonator":"",kind:(r==null?void 0:r.kind)??"",ammo:i&&r&&r.mag?i.ammo:-1,reserve:i&&r&&r.mag?i.reserve:-1,mag:(r==null?void 0:r.mag)??0,reloading:n.reloading,slot:n.slot,primary:n.primary?Le[n.primary.id].name:"",secondary:n.secondary?Le[n.secondary.id].name:"",nades:[...n.nades],resonator:n.resonator,zone:e.world.zoneName(n.x,n.z,this.settings.lang==="en"),flood:c,res:e.res.state,resSite:e.res.site,plant:t.planting>0?Math.min(1,(e.time-t.planting)/qt.plant):0,defuse:t.defusing>0?Math.min(1,(e.time-t.defusing)/(t.kit?qt.defuseKit:qt.defuse)):0,inSite:!!e.world.site(t.x,t.z),canBuy:e.canBuy(t),killfeed:this.killfeed.filter(h=>e.time-h.t<7),radio:this.radio.filter(h=>e.time-h.t<6),banner:this.banner&&e.time-this.banner.t<(e.phase==="end"||e.phase==="buy"?6:3.5)?this.banner:null,fps:this.fps,time:e.time,xp:this.profile.xp+this.xpGain,dmLimit:e.dmLimit,nearDrop:e.drops.some(h=>!h.res&&Math.hypot(h.x-t.x,h.z-t.z)<1.2)}}}let wi=null;const Ls=s=>wi==null?void 0:wi[s];function Pd(){if(wi)return wi;wi={};const s=256,e=96;try{const t=new lc({antialias:!0,alpha:!0,preserveDrawingBuffer:!0});t.setSize(s,e,!1),t.setPixelRatio(1),t.toneMapping=Is,t.toneMappingExposure=1.5,t.setClearColor(0,0);const n=new Ts,i=new ji(t),r=i.fromScene(new vd,.04);n.environment=r.texture;const a=new Ps(16777215,2.5);a.position.set(-3,4,1),n.add(a);const o=new Xa(-1,1,1,-1,.1,20);for(const c of[...Object.keys(Le),...Object.keys(Pt)]){const l=c in Le?Ya(c):Ba(c);n.add(l);const h=new di().setFromObject(l),d=h.getCenter(new k),u=h.getSize(new k),f=Math.max(u.y/2,u.z/2*e/s)*1.08,p=f*s/e;o.left=-p,o.right=p,o.top=f,o.bottom=-f,o.position.set(d.x-5,d.y+.5,d.z),o.lookAt(d),o.updateProjectionMatrix(),t.render(n,o),wi[c]=t.domElement.toDataURL("image/png"),n.remove(l)}r.dispose(),i.dispose(),t.dispose(),t.forceContextLoss()}catch{}return wi}const gu={fwd:["Vorwärts","Forward"],back:["Rückwärts","Back"],left:["Links","Left"],right:["Rechts","Right"],jump:["Springen","Jump"],crouch:["Ducken","Crouch"],walk:["Leise gehen","Walk"],reload:["Nachladen","Reload"],use:["Benutzen / Anbringen","Use / plant"],drop:["Waffe fallen lassen","Drop weapon"],inspect:["Betrachten","Inspect"],buy:["Kaufmenü","Buy menu"],score:["Punktetabelle","Scoreboard"],s1:["Hauptwaffe","Primary"],s2:["Pistole","Pistol"],s3:["Messer","Knife"],s4:["Bojen","Grenades"],s5:["Resonator","Resonator"],last:["Letzte Waffe","Last weapon"]},uc={fwd:"KeyW",back:"KeyS",left:"KeyA",right:"KeyD",jump:"Space",crouch:"KeyC",walk:"ShiftLeft",reload:"KeyR",use:"KeyE",drop:"KeyG",inspect:"KeyF",buy:"KeyB",score:"Tab",s1:"Digit1",s2:"Digit2",s3:"Digit3",s4:"Digit4",s5:"Digit5",last:"KeyQ"},sr={sens:1,fov:90,invertY:!1,keys:uc,quality:3,scale:1,autoRes:!0,fpsCap:0,vsync:!0,shadows:!0,vol:{master:.8,sfx:.9,music:.5,amb:.6},colorblind:!1,lang:"de",crosshair:{size:7,thick:2,gap:4,dot:!1,color:"#5cf2a8",outline:!0,dynamic:!0,alpha:1},showSpread:!1,bob:1,showFps:!1},Nd="nullpegel.settings.v1";function xu(){try{const s=JSON.parse(localStorage.getItem(Nd)??"{}");return{...sr,...s,keys:{...uc,...s.keys??{}},vol:{...sr.vol,...s.vol??{}},crosshair:{...sr.crosshair,...s.crosshair??{}}}}catch{return{...sr}}}function Z1(s){try{localStorage.setItem(Nd,JSON.stringify(s))}catch{}}const dc=s=>s.replace(/^Key/,"").replace(/^Digit/,"").replace("ShiftLeft","Umschalt").replace("ControlLeft","Strg").replace("Space","Leertaste").replace("AltLeft","Alt"),J1=["leicht","normal","schwer","experte"],Q1={leicht:["Leicht","Easy"],normal:["Normal","Normal"],schwer:["Schwer","Hard"],experte:["Experte","Expert"]},e_={"Kaufphase vorbei":"Buy time is over","Andere Fraktion":"Other faction","Immer dabei":"Always carried","Nur Deichwacht":"Dyke Watch only","Schon vorhanden":"Already owned","Maximal 4 Bojen":"Max. 4 grenades","Zu wenig Geld":"Not enough money"},t_={nebel:"Smoke buoy",blitz:"Flash buoy",spreng:"Blast buoy",brand:"Fire oil",koeder:"Sound decoy"},n_=()=>typeof matchMedia<"u"&&matchMedia("(pointer: coarse)").matches,wa=s=>{const e=Math.floor(Math.sqrt(s/60))+1,t=(e-1)**2*60,n=e**2*60;return{lvl:e,k:(s-t)/(n-t),next:n-s}},vu=s=>{const e=Math.max(0,Math.ceil(s));return`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`},Fo=[{id:"pistol",de:"Pistolen",en:"Pistols",items:["moewe","krabbe","anker"]},{id:"smg",de:"Nahkampf",en:"Close range",items:["stint","kescher"]},{id:"rifle",de:"Gewehre",en:"Rifles",items:["lotse","brecher","dorn"]},{id:"heavy",de:"Schwer",en:"Heavy",items:["leuchtturm","walross"]},{id:"gear",de:"Ausrüstung",en:"Equipment",items:["vest","vestHelmet","kit"]},{id:"nade",de:"Bojen",en:"Grenades",items:["nebel","blitz","spreng","brand","koeder"]}];function w_(){const s=Hd(),e=ke.useRef(null),t=ke.useRef(null),n=ke.useRef(null),[i,r]=ke.useState(()=>{const K=xu();return localStorage.getItem("nullpegel.settings.v1")||(K.lang=Gd()==="en"?"en":"de"),K}),[a,o]=ke.useState("menu"),[c,l]=ke.useState(null),[h,d]=ke.useState(!1),[u,f]=ke.useState(!1),[p,x]=ke.useState(!1),[m,g]=ke.useState(!1),[M,w]=ke.useState(!1),[_,y]=ke.useState(()=>Ti()),[b,v]=ke.useState(()=>{try{return{mode:"short",side:1,level:"normal",map:"siel",...JSON.parse(localStorage.getItem("nullpegel.setup.v1")??"{}")}}catch{return{mode:"short",side:1,level:"normal",map:"siel"}}}),[S,I]=ke.useState(0),[C]=ke.useState(n_),[D,U]=ke.useState(!1),T=ke.useCallback((K,$)=>i.lang==="en"?$:K,[i.lang]),N=h||p||m||!M,F=ke.useRef(b.map);F.current=b.map;const H=ke.useCallback(()=>{var $;if(!e.current||!t.current)return;($=n.current)==null||$.destroy();try{n.current=new K1(e.current,t.current,xu(),F.current)}catch(de){console.error(de),U(!0);return}const K=n.current;K.startLoop(),K.onLockChange=de=>{de?(w(!0),x(!1),K.paused=!1):K.game&&!K.menuMode&&!K.uiOpen&&K.game.phase!=="over"&&(x(!0),K.paused=!0)},K.onAction=de=>{de==="buy"&&d(Pe=>!Pe),de==="score"&&f(!0),de==="scoreUp"&&f(!1)},K.onMatchEnd=()=>{o("over"),d(!1),f(!1),y(Ti())}},[]);ke.useEffect(()=>(H(),()=>{var K;(K=n.current)==null||K.destroy(),n.current=null}),[H]),ke.useEffect(()=>{const K=setTimeout(Pd,900);return()=>clearTimeout(K)},[]),ke.useEffect(()=>{const K=new URLSearchParams(location.hash.split("?")[1]??"");if(!K.has("autotest"))return;const $=setTimeout(()=>{const de=n.current;de&&(window.__np=de,de.startMatch({mode:K.get("mode")??"short",map:K.get("map")==="werft"?"werft":"siel",humanSide:K.get("side")==="0"?0:1,seed:Number(K.get("seed")??7),humans:1},K.get("level")??"normal"),de.enableAutopilot(),de.timeScale=Number(K.get("speed")??1),de.paused=!1,o("game"),w(!0),l(de.hud()))},400);return()=>clearTimeout($)},[]),ke.useEffect(()=>{const K=n.current;K&&(K.uiOpen=h||m||p),K&&(h||m)&&document.pointerLockElement&&document.exitPointerLock()},[h,m,p]),ke.useEffect(()=>{if(a!=="game")return;const K=setInterval(()=>{var $;return l((($=n.current)==null?void 0:$.hud())??null)},66);return()=>clearInterval(K)},[a]),ke.useEffect(()=>{const K=$=>{if(a==="game"){if($.code==="Backquote"||$.code==="F8"){$.preventDefault(),g(de=>!de);return}if($.code==="Escape"&&(h||m)){d(!1),g(!1);return}$.code==="Escape"&&C&&!p&&(x(!0),n.current&&(n.current.paused=!0))}};return window.addEventListener("keydown",K),()=>window.removeEventListener("keydown",K)},[a,h,m,p,C]);const V=ke.useCallback(()=>{const K=n.current;K&&(x(!1),d(!1),g(!1),K.uiOpen=!1,K.paused=!1,w(!0),C||K.lock())},[C]);ke.useEffect(()=>{var K;!h&&!m&&a==="game"&&M&&!p&&!C&&!document.pointerLockElement&&((K=n.current)==null||K.lock())},[h,m]);const Q=K=>{var $;r(K),Z1(K),($=n.current)==null||$.applySettings(K)},j=()=>{localStorage.setItem("nullpegel.setup.v1",JSON.stringify(b));let K=n.current;K&&((K.settings.quality!==i.quality||K.mapView.lamps.length===0&&i.quality>0)&&(H(),K=n.current,!K)||(I(Ti().xp),K.startMatch({mode:b.mode,map:b.map,humanSide:b.side,seed:Math.random()*1e9|0,humans:1},b.mode==="train"?"normal":b.level),o("game"),w(C),x(!1),d(!1),l(K.hud()),C?(K.paused=!1,K.ensureAudio()):K.paused=!0))},J=()=>{var K,$;(K=n.current)==null||K.commitXp(),($=n.current)==null||$.toMenu(),o("menu"),x(!1),d(!1),g(!1),y(Ti())},ue=()=>{J(),s("/minispiele")},oe=E.jsxs("div",{className:`np-root ${C?"np-touch":""} ${i.colorblind?"np-cb":""}`,onContextMenu:K=>K.preventDefault(),children:[E.jsx("canvas",{ref:e,className:"np-canvas"}),E.jsx("canvas",{ref:t,className:"np-overlay"}),D&&E.jsxs("div",{className:"np-panel np-center",children:[E.jsx("h2",{children:"WebGL"}),E.jsx("p",{children:T("Dein Browser kann hier kein 3D darstellen. Bitte Hardwarebeschleunigung aktivieren oder einen anderen Browser versuchen.","Your browser cannot render 3D here. Please enable hardware acceleration or try another browser.")}),E.jsx("button",{className:"np-btn",onClick:()=>s("/minispiele"),children:T("Zurück","Back")})]}),a==="menu"&&E.jsx(i_,{L:T,profile:_,onPlay:()=>o("play"),onTrain:()=>{v({...b,mode:"train"}),o("play")},onInv:()=>o("inventory"),onSettings:()=>o("settings"),onQuit:ue}),a==="play"&&E.jsx(a_,{L:T,setup:b,setSetup:v,onBack:()=>{var K;(K=n.current)==null||K.setMap(b.map),o("menu")},onStart:j}),a==="inventory"&&E.jsx(v_,{L:T,profile:_,setProfile:K=>{var $;y(K),Rd(K),($=n.current)==null||$.refreshProfile()},onBack:()=>o("menu"),lang:i.lang}),a==="settings"&&E.jsx(m_,{L:T,s:i,set:Q,onBack:()=>{var K;return o((K=n.current)!=null&&K.game?"game":"menu")}}),a==="game"&&c&&E.jsx(l_,{L:T,h:c,s:i,touch:C}),a==="game"&&c&&C&&!N&&E.jsx(__,{eng:n,s:i,onBuy:()=>d(K=>!K),onScore:K=>f(K),onPause:()=>{x(!0),n.current&&(n.current.paused=!0)},h:c}),a==="game"&&h&&c&&E.jsx(u_,{L:T,eng:n,h:c,onClose:()=>d(!1),lang:i.lang}),a==="game"&&u&&E.jsx(d_,{L:T,eng:n}),a==="game"&&m&&E.jsx(p_,{eng:n,onClose:()=>g(!1),L:T}),a==="game"&&!M&&!p&&E.jsx("div",{className:"np-click",onClick:V,children:E.jsxs("div",{className:"np-panel np-center",children:[E.jsx("div",{className:"np-kicker",children:T("Bereit","Ready")}),E.jsx("h2",{children:T("Klicken zum Spielen","Click to play")}),E.jsx(Id,{L:T,s:i})]})}),a==="game"&&p&&E.jsx(o_,{L:T,onResume:V,onSettings:()=>o("settings"),onMenu:J,s:i}),a==="over"&&E.jsx(f_,{L:T,eng:n,xpBefore:S,onAgain:j,onMenu:J,lang:i.lang})]});return Vd.createPortal(oe,document.body)}function Ld({small:s}){return E.jsxs("div",{className:`np-brand ${s?"sm":""}`,children:[E.jsxs("span",{className:"np-gauge","aria-hidden":"true",children:[E.jsx("i",{}),E.jsx("i",{}),E.jsx("i",{}),E.jsx("i",{}),E.jsx("i",{})]}),E.jsxs("b",{children:["NULL",E.jsx("span",{children:"PEGEL"})]})]})}function i_({L:s,profile:e,onPlay:t,onTrain:n,onInv:i,onSettings:r,onQuit:a}){const o=wa(e.xp);return E.jsxs("div",{className:"np-menu",children:[E.jsxs("div",{className:"np-menu-col",children:[E.jsx(Ld,{}),E.jsx("p",{className:"np-tag",children:s("Taktischer 5-gegen-5-Shooter an der Nordseeküste. Deichwacht gegen Brandung – in der Schleuse „Siel“ und in der „Werft“.","Tactical 5v5 shooter on the North Sea coast. Dyke Watch versus Breakers – in the lock “Siel” and the shipyard “Werft”.")}),E.jsxs("nav",{className:"np-nav",children:[E.jsxs("button",{className:"np-btn big primary",onClick:t,children:[s("Spielen","Play"),E.jsx("small",{children:s("Match gegen Bots","Match vs bots")})]}),E.jsxs("button",{className:"np-btn big",onClick:n,children:[s("Training","Training"),E.jsx("small",{children:s("Ziele, Rückstoß, Bojen","Targets, recoil, grenades")})]}),E.jsxs("button",{className:"np-btn big",onClick:i,children:[s("Inventar","Inventory"),E.jsx("small",{children:s("Lackierungen, Messer, Handschuhe","Finishes, knives, gloves")})]}),E.jsxs("button",{className:"np-btn big",onClick:r,children:[s("Einstellungen","Settings"),E.jsx("small",{children:s("Steuerung, Grafik, Ton, Fadenkreuz","Controls, graphics, audio, crosshair")})]}),E.jsxs("button",{className:"np-btn big ghost",onClick:a,children:[s("Beenden","Quit"),E.jsx("small",{children:s("Zurück zu den Spielen","Back to the games")})]})]})]}),E.jsxs("div",{className:"np-menu-side",children:[E.jsxs("div",{className:"np-card np-rank",children:[E.jsx("div",{className:"np-kicker",children:s("Dienstgrad","Rank")}),E.jsxs("div",{className:"np-rank-row",children:[E.jsx("b",{children:o.lvl}),E.jsxs("div",{children:[E.jsx("div",{className:"np-bar",children:E.jsx("i",{style:{width:`${Math.round(o.k*100)}%`}})}),E.jsxs("small",{children:[e.xp," XP · ",s(`noch ${o.next} bis Stufe ${o.lvl+1}`,`${o.next} to level ${o.lvl+1}`)]})]})]})]}),E.jsxs("div",{className:"np-card np-lore",children:[E.jsx("div",{className:"np-kicker",children:s("Lage","Briefing")}),E.jsx("p",{children:s("Die Brandung will den Resonator an einer der beiden Pumpstationen anbringen. Die Deichwacht hält Station A und B, in der alten Schleuse „Siel“ oder in der „Werft“. In den letzten 45 Sekunden steigt das Wasser im Kanal.","The Breakers want to plant the resonator at one of the two pump stations. The Dyke Watch holds stations A and B, in the old lock “Siel” or in the shipyard “Werft”. In the last 45 seconds the water in the channel rises.")})]})]})]})}function bs({value:s,options:e,onChange:t}){return E.jsx("div",{className:"np-seg",children:e.map(n=>E.jsxs("button",{className:n.v===s?"on":"","aria-pressed":n.v===s,onClick:()=>t(n.v),children:[n.label,n.sub&&E.jsx("small",{children:n.sub})]},String(n.v)))})}function s_({id:s}){const e=ke.useRef(null);return ke.useEffect(()=>{const t=ka[s](),n=e.current;if(!n)return;const i=3;n.width=t.d*i,n.height=t.w*i;const r=n.getContext("2d");if(r){for(let a=0;a<t.d;a++)for(let o=0;o<t.w;o++){const c=t.cells[a*t.w+o];c.ch!=="#"&&(r.fillStyle=c.ch==="b"?"#123a44":c.ch==="~"?"#2b7480":c.ch==="A"||c.ch==="B"?"#f2c230":c.top>1.05?"#3a4d54":c.top>.3?"#63777e":"#93a5aa",r.fillRect((t.d-1-a)*i,o*i,i,i))}r.fillStyle="#10282d",r.font="bold 30px Arial",r.textAlign="center",r.textBaseline="middle";for(const a of t.sites)r.fillText(a.id,(t.d-a.center.z)*i,a.center.x*i)}},[s]),E.jsx("canvas",{ref:e,className:"np-plan","aria-hidden":"true"})}const r_=[{v:"siel",name:"Siel",de:"Schleuse am Abend · enge Mitte, Spülkanal",en:"lock at dusk · tight middle, flush channel"},{v:"werft",name:"Werft",de:"Trockendock am Morgen · Helling, Segelhaus",en:"dry dock at dawn · slipway, sail loft"}];function a_({L:s,setup:e,setSetup:t,onBack:n,onStart:i}){return E.jsx("div",{className:"np-screen",children:E.jsxs("div",{className:"np-panel np-setup",children:[E.jsxs("header",{children:[E.jsx(Ld,{small:!0}),E.jsx("h2",{children:s("Spiel einrichten","Set up a game")})]}),E.jsx("label",{className:"np-label",children:s("Modus","Mode")}),E.jsx(bs,{value:e.mode,onChange:r=>t({...e,mode:r}),options:[{v:"short",label:s("Kurzes Match","Short match"),sub:s("bis 7 Runden","first to 7")},{v:"match",label:s("Match","Match"),sub:s("bis 13, Verlängerung","first to 13, overtime")},{v:"dm",label:s("Jeder gegen jeden","Free for all"),sub:s("30 Treffer, sofort wieder da","30 kills, instant respawn")},{v:"train",label:s("Training","Training"),sub:s("Ziele, Bojenbahnen, unendlich Munition","targets, grenade arcs, infinite ammo")}]}),e.mode!=="train"&&E.jsxs(E.Fragment,{children:[E.jsx("label",{className:"np-label",children:s("Karte","Map")}),E.jsx("div",{className:"np-maps",children:r_.map(r=>E.jsxs("button",{className:r.v===e.map?"on":"","aria-pressed":r.v===e.map,onClick:()=>t({...e,map:r.v}),children:[E.jsx(s_,{id:r.v}),E.jsxs("span",{children:[E.jsx("b",{children:r.name}),E.jsx("small",{children:s(r.de,r.en)})]})]},r.v))})]}),e.mode!=="train"&&e.mode!=="dm"&&E.jsxs(E.Fragment,{children:[E.jsx("label",{className:"np-label",children:s("Deine Seite zum Start","Your starting side")}),E.jsx(bs,{value:e.side,onChange:r=>t({...e,side:r}),options:[{v:1,label:"Brandung",sub:s("Angriff · Resonator anbringen","attack · plant the resonator")},{v:0,label:"Deichwacht",sub:s("Verteidigung · Stationen halten","defence · hold the stations")}]})]}),e.mode!=="train"&&E.jsxs(E.Fragment,{children:[E.jsx("label",{className:"np-label",children:s("Bots","Bots")}),E.jsx(bs,{value:e.level,onChange:r=>t({...e,level:r}),options:J1.map(r=>{const a=_d[r].react,o=`${Math.round(a[0]*1e3)}–${Math.round(a[1]*1e3)} ms`;return{v:r,label:s(...Q1[r]),sub:s(`Reaktion ${o}`,`reaction ${o}`)}})})]}),E.jsxs("footer",{children:[E.jsx("button",{className:"np-btn ghost",onClick:n,children:s("Zurück","Back")}),E.jsx("button",{className:"np-btn primary",onClick:i,children:s("Los geht's","Start")})]})]})})}function Id({L:s,s:e}){const t=n=>E.jsx("kbd",{children:dc(e.keys[n])});return E.jsxs("div",{className:"np-keys",children:[E.jsxs("span",{children:[t("fwd"),t("left"),t("back"),t("right")," ",s("laufen","move")]}),E.jsxs("span",{children:[t("walk")," ",s("leise","walk")]}),E.jsxs("span",{children:[t("crouch")," ",s("ducken","crouch")]}),E.jsxs("span",{children:[t("jump")," ",s("springen","jump")]}),E.jsxs("span",{children:[t("buy")," ",s("kaufen","buy")]}),E.jsxs("span",{children:[t("use")," ",s("anbringen / abschalten","plant / defuse")]}),E.jsxs("span",{children:[t("reload")," ",s("nachladen","reload")]}),E.jsxs("span",{children:[t("score")," ",s("Punkte","score")]}),E.jsxs("span",{children:[E.jsx("kbd",{children:"^"})," ",s("Konsole","console")]})]})}function o_({L:s,onResume:e,onSettings:t,onMenu:n,s:i}){return E.jsx("div",{className:"np-dim",children:E.jsxs("div",{className:"np-panel np-center np-pause",children:[E.jsx("div",{className:"np-kicker",children:s("Pause","Paused")}),E.jsx("h2",{children:s("Spiel angehalten","Game paused")}),E.jsxs("nav",{className:"np-nav",children:[E.jsx("button",{className:"np-btn primary",onClick:e,children:s("Weiter","Resume")}),E.jsx("button",{className:"np-btn",onClick:t,children:s("Einstellungen","Settings")}),E.jsx("button",{className:"np-btn ghost",onClick:n,children:s("Match verlassen","Leave match")})]}),E.jsx(Id,{L:s,s:i})]})})}function l_({L:s,h:e,s:t,touch:n}){const i=d=>n?d===t.keys.buy?"Kauf":"E":dc(d),r=e.mySide===0?"dw":"br",a=e.mySide===0?"br":"dw",o=e.phase==="buy"?s("Kaufphase","Buy phase"):e.phase==="planted"?s("Resonator aktiv","Resonator active"):e.phase==="end"?s("Rundenende","Round over"):e.mode==="dm"?s("Jeder gegen jeden","Free for all"):e.mode==="train"?s("Training","Training"):s(`Runde ${e.round}`,`Round ${e.round}`),c=e.phase==="live"&&e.left<10||e.phase==="planted"&&e.left<10,l=e.hp<=25;let h="";return e.alive&&e.resonator&&e.inSite&&e.phase==="live"?h=s(`[${i(t.keys.use)}] halten: Resonator anbringen`,`Hold [${i(t.keys.use)}] to plant the resonator`):e.alive&&e.resonator&&e.phase==="live"?h=s("Du trägst den Resonator – bring ihn zu A oder B","You carry the resonator – take it to A or B"):e.alive&&e.res==="planted"&&e.mySide===0&&e.defuse===0?h=s(`Resonator finden und [${i(t.keys.use)}] halten zum Abschalten`,`Find the resonator and hold [${i(t.keys.use)}] to shut it down`):e.alive&&e.nearDrop?h=s(`[${i(t.keys.use)}] Waffe aufheben`,`[${i(t.keys.use)}] pick up weapon`):e.canBuy&&e.phase==="buy"&&(h=s(`[${i(t.keys.buy)}] Kaufmenü`,`[${i(t.keys.buy)}] buy menu`)),E.jsxs("div",{className:"np-hud",children:[E.jsxs("div",{className:"np-top",children:[e.mode==="dm"||e.mode==="train"?E.jsx("div",{className:"np-clock solo",children:E.jsxs("div",{className:"np-clock-face",children:[E.jsx("b",{className:c?"warn":"",children:e.mode==="train"?"∞":vu(e.left)}),E.jsx("small",{children:o})]})}):E.jsxs("div",{className:"np-clock",children:[E.jsxs("div",{className:`np-team ${r}`,children:[E.jsx("b",{children:e.score[0]}),E.jsx(_u,{n:e.aliveMine,side:r})]}),E.jsxs("div",{className:"np-clock-face",children:[E.jsx("b",{className:c?"warn":"",children:vu(e.left)}),E.jsx("small",{children:o}),e.res==="planted"&&E.jsx("i",{className:"np-res-dot"})]}),E.jsxs("div",{className:`np-team ${a}`,children:[E.jsx("b",{children:e.score[1]}),E.jsx(_u,{n:e.aliveEnemy,side:a})]})]}),e.flood>0&&E.jsxs("div",{className:"np-flood",children:[E.jsx("span",{children:s("Flutpegel","Flood level")}),E.jsx("div",{className:"np-bar water",children:E.jsx("i",{style:{width:`${Math.round(e.flood*100)}%`}})})]})]}),E.jsx("div",{className:"np-zone",children:e.zone}),t.showFps&&E.jsxs("div",{className:"np-fps",children:[e.fps," FPS"]}),E.jsx("div",{className:"np-feed",children:e.killfeed.map((d,u)=>E.jsxs("div",{className:`np-kill ${d.me?"me":""}`,children:[E.jsx("span",{className:d.kTeam===0?"dw":d.kTeam===1?"br":"",children:d.killer}),E.jsxs("em",{children:[Ls(d.w)?E.jsx("img",{className:"np-ico",src:Ls(d.w),alt:mu(d.w)}):mu(d.w),d.head?" ◎":"",d.wall?" ⟂":""]}),E.jsx("span",{className:d.vTeam===0?"dw":"br",children:d.victim})]},`${d.t}-${u}`))}),E.jsx("div",{className:"np-radio",children:e.radio.map((d,u)=>E.jsxs("div",{children:[d.who&&E.jsxs("b",{children:[d.who,":"]})," ",d.text]},`${d.t}-${u}`))}),e.banner&&E.jsxs("div",{className:`np-banner ${e.banner.tone}`,children:[E.jsx("b",{children:e.banner.title}),e.banner.sub&&E.jsx("small",{children:e.banner.sub})]},e.banner.t),e.spectating&&E.jsxs("div",{className:"np-spec",children:[s("Zuschauen","Spectating"),": ",E.jsx("b",{children:e.name})," ",E.jsx("small",{children:s("Klick: nächster Mitspieler","Click: next teammate")})]}),!e.alive&&!e.spectating&&e.mode!=="dm"&&E.jsx("div",{className:"np-spec",children:s("Ausgeschaltet – nächste Runde gehts weiter","Eliminated – back next round")}),!e.alive&&e.mode==="dm"&&E.jsx("div",{className:"np-spec",children:s("Gleich wieder dabei …","Respawning …")}),(e.plant>0||e.defuse>0)&&E.jsxs("div",{className:"np-progress",children:[E.jsx("span",{children:e.plant>0?s("Resonator wird angebracht","Planting resonator"):s("Resonator wird abgeschaltet","Shutting down resonator")}),E.jsx("div",{className:"np-bar",children:E.jsx("i",{style:{width:`${Math.round((e.plant||e.defuse)*100)}%`}})})]}),h&&E.jsx("div",{className:"np-hint",children:h}),E.jsxs("div",{className:`np-vitals ${l?"low":""}`,children:[E.jsxs("div",{className:"np-dial",children:[E.jsx(Mu,{k:e.hp/100,color:l?"#ff5a4a":"#5cf2a8"}),E.jsx("b",{children:e.hp}),E.jsx("small",{children:s("Leben","Health")})]}),E.jsxs("div",{className:"np-dial",children:[E.jsx(Mu,{k:e.armor/100,color:"#8fc7ff"}),E.jsx("b",{children:e.armor}),E.jsx("small",{children:s("Weste","Vest")}),e.helmet&&E.jsx("svg",{className:"np-helm",viewBox:"0 0 20 16",role:"img","aria-label":s("mit Helm","with helmet"),children:E.jsx("path",{d:"M1 12a9 9 0 0 1 18 0v1.5H1z M12.5 13.5h6.5V16h-4.5z",fill:"currentColor"})})]}),e.kit&&E.jsx("div",{className:"np-chip",children:s("Werkzeug","Kit")}),e.mode!=="dm"&&e.mode!=="train"&&E.jsxs("div",{className:`np-money ${e.canBuy?"on":""}`,children:[e.money.toLocaleString("de-DE")," ",E.jsx("small",{children:"Taler"})]})]}),E.jsxs("div",{className:"np-arms",children:[E.jsxs("div",{className:"np-ammo",children:[e.ammo>=0?E.jsxs(E.Fragment,{children:[E.jsx("b",{className:e.ammo<=Math.ceil(e.mag*.2)?"warn":"",children:e.ammo}),E.jsxs("span",{children:["/ ",e.reserve]})]}):E.jsx("b",{className:"sm",children:e.weapon}),e.reloading&&E.jsx("em",{children:s("lädt …","reloading …")})]}),E.jsx("div",{className:"np-wname",children:e.ammo>=0&&e.weapon}),E.jsxs("div",{className:"np-slots",children:[e.primary&&E.jsxs("span",{className:e.slot===1?"on":"",children:[E.jsx("kbd",{children:"1"}),e.primary]}),e.secondary&&E.jsxs("span",{className:e.slot===2?"on":"",children:[E.jsx("kbd",{children:"2"}),e.secondary]}),E.jsxs("span",{className:e.slot===3?"on":"",children:[E.jsx("kbd",{children:"3"}),s("Messer","Knife")]}),e.nades.length>0&&E.jsxs("span",{className:e.slot===4?"on":"",children:[E.jsx("kbd",{children:"4"}),e.nades.map((d,u)=>E.jsx("i",{className:`np-nade ${d}`,title:Pt[d].name},u))]}),e.resonator&&E.jsxs("span",{className:`res ${e.slot===5?"on":""}`,children:[E.jsx("kbd",{children:"5"}),"Resonator"]})]})]})]})}function _u({n:s,side:e}){return E.jsx("span",{className:`np-pips ${e}`,children:Array.from({length:5},(t,n)=>E.jsx("i",{className:n<s?"on":""},n))})}function Mu({k:s,color:e}){const n=2*Math.PI*22,i=Math.max(0,Math.min(1,s));return E.jsxs("svg",{viewBox:"0 0 54 54",className:"np-dial-svg","aria-hidden":"true",children:[E.jsx("circle",{cx:"27",cy:"27",r:22,fill:"none",stroke:"rgba(255,255,255,0.12)",strokeWidth:"5"}),E.jsx("circle",{cx:"27",cy:"27",r:22,fill:"none",stroke:e,strokeWidth:"5",strokeLinecap:"round",strokeDasharray:`${n*i*.75} ${n}`,transform:"rotate(135 27 27)"}),Array.from({length:9},(r,a)=>{const o=(135+a*33.75)*Math.PI/180;return E.jsx("line",{x1:27+Math.cos(o)*15,y1:27+Math.sin(o)*15,x2:27+Math.cos(o)*17.5,y2:27+Math.sin(o)*17.5,stroke:"rgba(242,194,48,0.55)",strokeWidth:"1"},a)})]})}function c_(s,e){return s in Le?Le[s].name:s in Pt?e==="en"?t_[s]:Pt[s].name:{vest:["Schutzweste","Vest"],vestHelmet:["Weste + Helm","Vest + helmet"],kit:["Werkzeugrolle","Defuse kit"]}[s][e==="en"?1:0]}function h_(s,e){const t=e==="en";if(s in Le){const n=Le[s];return`${Sd[n.kind][t?1:0]} · ${n.damage}${n.pellets>1?`×${n.pellets}`:""} ${t?"dmg":"Schaden"} · ${n.mag} ${t?"rds":"Schuss"}`}return s in Pt?{nebel:["16 s Sichtschutz, füllt Räume","16 s cover, fills rooms"],blitz:["blendet alle, die hinsehen","blinds everyone looking"],spreng:["Splitterschaden im Umkreis","blast damage around it"],brand:["7 s Feuerfläche, Nebel löscht","7 s fire, smoke puts it out"],koeder:["täuscht Schritte und Schüsse vor","fakes steps and shots"]}[s][t?1:0]:{vest:["100 Panzerung","100 armour"],vestHelmet:["Panzerung und Kopfschutz","armour and head protection"],kit:["Abschalten in 5 s statt 10 s","shut down in 5 s instead of 10 s"]}[s][t?1:0]}function u_({L:s,eng:e,h:t,onClose:n,lang:i}){const[r,a]=ke.useState(null),[o,c]=ke.useState(-1),[,l]=ke.useState(0);Pd(),ke.useEffect(()=>{t.canBuy||n()},[t.canBuy]);const h=e.current,d=h==null?void 0:h.game,u=h==null?void 0:h.me,f=d&&u?d.players.filter(M=>M!==u&&M.alive&&M.squad===u.squad&&!M.dummy&&d.cfg.mode!=="dm"):[],p=ke.useCallback((M,w=!1)=>{const _=e.current;!(_!=null&&_.game)||!_.me||(w?_.game.sell(_.me,M):_.game.buy(_.me,M,o),l(y=>y+1))},[e,o]);if(ke.useEffect(()=>{const M=w=>{var b;const _=(b=/^Digit([1-9])$/.exec(w.code))==null?void 0:b[1];if(!_){w.code==="Backspace"&&a(null);return}w.preventDefault(),w.stopPropagation();const y=Number(_)-1;if(r===null)y<Fo.length&&a(y);else{const v=Fo[r].items[y];v&&p(v),a(null)}};return window.addEventListener("keydown",M,!0),()=>window.removeEventListener("keydown",M,!0)},[r,p]),!d||!u)return null;const x=M=>{var w,_;return((w=u.primary)==null?void 0:w.id)===M||((_=u.secondary)==null?void 0:_.id)===M||M==="vest"&&u.armor>=100||M==="vestHelmet"&&u.helmet||M==="kit"&&u.kit},m=M=>d.phase==="buy"&&u.bought.some(w=>w.item===M),g=d.cfg.mode==="dm"||d.cfg.mode==="train";return E.jsx("div",{className:"np-dim",onMouseDown:M=>{M.target===M.currentTarget&&n()},children:E.jsxs("div",{className:"np-panel np-buy",children:[E.jsxs("header",{children:[E.jsxs("div",{children:[E.jsxs("div",{className:"np-kicker",children:[s("Kaufmenü","Buy menu")," · ",d.side(u)===0?"Deichwacht":"Brandung"]}),E.jsx("h2",{children:g?s("Alles frei","Everything free"):E.jsxs(E.Fragment,{children:[u.money.toLocaleString("de-DE")," ",E.jsx("small",{children:"Taler"})]})})]}),E.jsxs("div",{className:"np-buy-meta",children:[d.phase==="buy"&&E.jsx("span",{className:"np-chip",children:s(`Kaufzeit ${Math.ceil(d.phaseEnd-d.time)} s`,`Buy time ${Math.ceil(d.phaseEnd-d.time)} s`)}),f.length>0&&E.jsxs("label",{className:"np-for",children:[s("Kaufen für","Buy for")," ",E.jsxs("select",{value:o,onChange:M=>c(Number(M.target.value)),children:[E.jsx("option",{value:-1,children:s("mich","me")}),f.map(M=>E.jsxs("option",{value:M.id,children:[M.name," (",M.money,")"]},M.id))]})]}),E.jsxs("button",{className:"np-btn ghost sm",onClick:n,children:[s("Schließen","Close")," ",E.jsx("kbd",{children:"B"})]})]})]}),E.jsx("div",{className:"np-buy-grid",children:Fo.map((M,w)=>E.jsxs("section",{className:r===w?"on":"",children:[E.jsxs("h3",{children:[E.jsx("kbd",{children:w+1}),s(M.de,M.en)]}),M.items.map((_,y)=>{const b=d.buyable(u,_),v=x(_),S=m(_),I=_ in Pt?u.nades.filter(C=>C===_).length:0;return E.jsxs("button",{className:`np-item ${b?"off":""} ${v?"own":""}`,onClick:()=>p(_),onContextMenu:C=>{C.preventDefault(),S&&p(_,!0)},title:b?i==="en"?e_[b]??b:b:"",children:[E.jsx("span",{className:"k",children:r===w?y+1:""}),Ls(_)&&E.jsx("img",{className:"np-ico",src:Ls(_),alt:""}),E.jsxs("span",{className:"n",children:[c_(_,i),I>0&&E.jsxs("em",{children:[" ×",I]}),E.jsx("small",{children:h_(_,i)})]}),E.jsx("span",{className:"p",children:g?"—":_==="vestHelmet"&&u.armor>=100&&!u.helmet?lr.vestHelmet-lr.vest:d.price(_)}),S&&E.jsx("span",{className:"r",onClick:C=>{C.stopPropagation(),p(_,!0)},title:s("Zurückgeben","Refund"),children:"↺"})]},_)})]},M.id))}),E.jsxs("footer",{className:"np-buy-foot",children:[s(`Ziffern: Gruppe, dann Gegenstand · Rechtsklick oder ↺: in der Kaufzeit zurückgeben · höchstens ${Pl} Bojen`,`Digits: group, then item · right-click or ↺: refund during buy time · max ${Pl} grenades`),t.phase!=="buy"&&!g&&E.jsxs("b",{children:[" · ",s("Kaufzeit vorbei","Buy time over")]})]})]})})}function d_({L:s,eng:e}){var c,l;const[,t]=ke.useState(0);ke.useEffect(()=>{const h=setInterval(()=>t(d=>d+1),250);return()=>clearInterval(h)},[]);const n=(c=e.current)==null?void 0:c.game,i=(l=e.current)==null?void 0:l.me;if(!n||!i)return null;const r=h=>h.sort((d,u)=>u.stats.kills-d.stats.kills||d.stats.deaths-u.stats.deaths).map(d=>E.jsxs("tr",{className:`${d===i?"me":""} ${d.alive?"":"dead"}`,children:[E.jsxs("td",{className:"nm",children:[d.name,d.resonator&&E.jsx("i",{className:"np-res-ico",title:"Resonator"})]}),E.jsx("td",{children:d.stats.kills}),E.jsx("td",{children:d.stats.assists}),E.jsx("td",{children:d.stats.deaths}),E.jsx("td",{children:Math.round(d.stats.damage/Math.max(1,n.round-(n.phase==="buy"?1:0)))}),E.jsxs("td",{children:[d.stats.kills?Math.round(d.stats.hs/d.stats.kills*100):0,"%"]}),E.jsx("td",{children:d.stats.mvp?`★${d.stats.mvp}`:""}),E.jsx("td",{children:d.squad===i.squad||n.cfg.mode==="dm"?d.money:""})]},d.id)),a=E.jsx("thead",{children:E.jsxs("tr",{children:[E.jsx("th",{children:s("Name","Name")}),E.jsx("th",{children:"K"}),E.jsx("th",{children:"A"}),E.jsx("th",{children:"T"}),E.jsx("th",{title:s("Schaden pro Runde","Damage per round"),children:"SpR"}),E.jsx("th",{children:s("Kopf","HS")}),E.jsx("th",{children:"MVP"}),E.jsx("th",{children:s("Geld","Money")})]})});if(n.cfg.mode==="dm"||n.cfg.mode==="train")return E.jsxs("div",{className:"np-score np-panel",children:[E.jsx("h2",{children:n.cfg.mode==="dm"?s(`Jeder gegen jeden · bis ${n.dmLimit}`,`Free for all · first to ${n.dmLimit}`):s("Training","Training")}),E.jsxs("table",{children:[a,E.jsx("tbody",{children:r(n.players.filter(h=>!h.dummy))})]})]});const o=[i.squad,1-i.squad];return E.jsxs("div",{className:"np-score np-panel",children:[E.jsx("div",{className:"np-score-head",children:o.map((h,d)=>E.jsxs("div",{className:n.side({squad:h})===0?"dw":"br",children:[E.jsx("b",{children:n.score[h]}),E.jsxs("span",{children:[n.side({squad:h})===0?"Deichwacht":"Brandung",d===0?s(" · dein Team"," · your team"):""]})]},h))}),E.jsx("div",{className:"np-history",children:n.history.map((h,d)=>E.jsx("i",{className:`${h.winner===i.squad?"win":"loss"} ${h.side===0?"dw":"br"}`,title:h.reason,children:{elim:"✕",time:"⏱",boom:"✹",defuse:"✓"}[h.reason]??"·"},d))}),o.map(h=>E.jsxs("table",{className:n.side({squad:h})===0?"dw":"br",children:[a,E.jsx("tbody",{children:r(n.players.filter(d=>d.squad===h))})]},h))]})}function f_({L:s,eng:e,xpBefore:t,onAgain:n,onMenu:i,lang:r}){var f,p;const a=(f=e.current)==null?void 0:f.game,o=(p=e.current)==null?void 0:p.me,c=Ti();if(!a||!o)return null;const l=a.cfg.mode==="dm",h=l?[...a.players].sort((x,m)=>m.stats.kills-x.stats.kills)[0]===o:a.score[o.squad]>a.score[1-o.squad],d=[...Oa.filter(x=>x.xp>t&&x.xp<=c.xp).map(x=>r==="en"?x.en:x.name),...wd.filter(x=>x.xp>t&&x.xp<=c.xp).map(x=>r==="en"?x.en:x.name),...Ed.filter(x=>x.xp>t&&x.xp<=c.xp).map(x=>r==="en"?x.en:x.name)],u=o.stats;return E.jsx("div",{className:"np-dim",children:E.jsxs("div",{className:`np-panel np-over ${h?"win":"loss"}`,children:[E.jsx("div",{className:"np-kicker",children:s("Match beendet","Match over")}),E.jsx("h1",{children:h?s("Sieg","Victory"):s("Niederlage","Defeat")}),!l&&E.jsxs("div",{className:"np-final",children:[E.jsx("b",{children:a.score[o.squad]}),E.jsx("span",{children:":"}),E.jsx("b",{children:a.score[1-o.squad]})]}),E.jsxs("div",{className:"np-stats",children:[E.jsxs("div",{children:[E.jsx("b",{children:u.kills}),E.jsx("small",{children:s("Ausgeschaltet","Kills")})]}),E.jsxs("div",{children:[E.jsx("b",{children:u.deaths}),E.jsx("small",{children:s("Tode","Deaths")})]}),E.jsxs("div",{children:[E.jsx("b",{children:u.assists}),E.jsx("small",{children:s("Vorlagen","Assists")})]}),E.jsxs("div",{children:[E.jsxs("b",{children:[u.kills?Math.round(u.hs/u.kills*100):0,"%"]}),E.jsx("small",{children:s("Kopftreffer","Headshots")})]}),E.jsxs("div",{children:[E.jsx("b",{children:Math.round(u.damage/Math.max(1,a.round))}),E.jsx("small",{children:s("Schaden/Runde","Damage/round")})]}),E.jsxs("div",{children:[E.jsx("b",{children:u.mvp}),E.jsx("small",{children:"MVP"})]})]}),E.jsxs("div",{className:"np-xp",children:[E.jsxs("span",{children:["+",c.xp-t," XP"]}),E.jsx("div",{className:"np-bar",children:E.jsx("i",{style:{width:`${Math.round(wa(c.xp).k*100)}%`}})}),E.jsx("small",{children:s(`Stufe ${wa(c.xp).lvl}`,`Level ${wa(c.xp).lvl}`)})]}),d.length>0&&E.jsxs("div",{className:"np-unlocks",children:[E.jsx("div",{className:"np-kicker",children:s("Neu freigeschaltet","Newly unlocked")}),d.map(x=>E.jsx("span",{className:"np-chip gold",children:x},x))]}),E.jsxs("footer",{children:[E.jsx("button",{className:"np-btn ghost",onClick:i,children:s("Hauptmenü","Main menu")}),E.jsx("button",{className:"np-btn primary",onClick:n,children:s("Nochmal","Play again")})]})]})})}function p_({eng:s,onClose:e,L:t}){const[n,i]=ke.useState([t("Konsole – „help“ für alle Befehle","Console – type “help” for all commands")]),[r,a]=ke.useState(""),o=ke.useRef(null);return ke.useEffect(()=>{setTimeout(()=>{var c;return(c=o.current)==null?void 0:c.focus()},0)},[]),E.jsxs("div",{className:"np-console",children:[E.jsx("div",{className:"np-console-out",children:n.map((c,l)=>E.jsx("div",{children:c},l))}),E.jsx("form",{onSubmit:c=>{var h;if(c.preventDefault(),!r.trim())return;const l=((h=s.current)==null?void 0:h.command(r))??"";i(d=>[...d.slice(-40),`> ${r}`,l]),a("")},children:E.jsx("input",{ref:o,value:r,onChange:c=>a(c.target.value.replace(/[`^]/g,"")),onKeyDown:c=>{(c.code==="Backquote"||c.code==="Escape"||c.code==="F8")&&(c.preventDefault(),e()),c.stopPropagation()},spellCheck:!1,autoComplete:"off",placeholder:"bot_add · money 16000 · noclip · give leuchtturm · round_restart · show_nav"})})]})}function Rn({label:s,value:e,min:t,max:n,step:i,onChange:r,fmt:a}){return E.jsxs("label",{className:"np-slider",children:[E.jsx("span",{children:s}),E.jsx("input",{type:"range",min:t,max:n,step:i,value:e,onChange:o=>r(Number(o.target.value))}),E.jsx("b",{children:a?a(e):e})]})}function si({label:s,value:e,onChange:t,sub:n}){return E.jsxs("label",{className:"np-toggle",children:[E.jsxs("span",{children:[s,n&&E.jsx("small",{children:n})]}),E.jsx("button",{role:"switch","aria-checked":e,className:e?"on":"",onClick:()=>t(!e),children:E.jsx("i",{})})]})}function m_({L:s,s:e,set:t,onBack:n}){const[i,r]=ke.useState("ctl"),[a,o]=ke.useState(null);ke.useEffect(()=>{if(!a)return;const l=h=>{if(h.preventDefault(),h.stopPropagation(),h.code!=="Escape"){const d={...e.keys};for(const u of Object.keys(d))d[u]===h.code&&(d[u]=e.keys[a]);d[a]=h.code,t({...e,keys:d})}o(null)};return window.addEventListener("keydown",l,!0),()=>window.removeEventListener("keydown",l,!0)},[a,e,t]);const c=[["ctl",s("Steuerung","Controls")],["gfx",s("Grafik","Graphics")],["snd",s("Ton","Audio")],["xh",s("Fadenkreuz","Crosshair")],["misc",s("Sonstiges","Other")]];return E.jsx("div",{className:"np-screen",children:E.jsxs("div",{className:"np-panel np-settings",children:[E.jsxs("header",{children:[E.jsx("h2",{children:s("Einstellungen","Settings")}),E.jsx("nav",{className:"np-tabs",children:c.map(([l,h])=>E.jsx("button",{className:i===l?"on":"",onClick:()=>r(l),children:h},l))})]}),E.jsxs("div",{className:"np-settings-body",children:[i==="ctl"&&E.jsxs(E.Fragment,{children:[E.jsx(Rn,{label:s("Mausempfindlichkeit","Mouse sensitivity"),value:e.sens,min:.1,max:4,step:.05,onChange:l=>t({...e,sens:l}),fmt:l=>l.toFixed(2)}),E.jsx(Rn,{label:s("Sichtfeld (horizontal)","Field of view (horizontal)"),value:e.fov,min:70,max:110,step:1,onChange:l=>t({...e,fov:l}),fmt:l=>`${l}°`}),E.jsx(si,{label:s("Maus-Y umkehren","Invert mouse Y"),value:e.invertY,onChange:l=>t({...e,invertY:l})}),E.jsx(Rn,{label:s("Waffenschwanken","Weapon bob"),value:e.bob,min:0,max:1.5,step:.05,onChange:l=>t({...e,bob:l}),fmt:l=>`${Math.round(l*100)} %`}),E.jsx("div",{className:"np-binds",children:Object.keys(gu).map(l=>E.jsxs("div",{className:"np-bind",children:[E.jsx("span",{children:s(...gu[l])}),E.jsx("button",{className:a===l?"wait":"",onClick:()=>o(l),children:a===l?s("Taste drücken …","Press a key …"):dc(e.keys[l])})]},l))}),E.jsx("button",{className:"np-btn ghost sm",onClick:()=>t({...e,keys:{...uc}}),children:s("Tasten zurücksetzen","Reset keys")})]}),i==="gfx"&&E.jsxs(E.Fragment,{children:[E.jsx("label",{className:"np-label",children:s("Qualität","Quality")}),E.jsx(bs,{value:e.quality,onChange:l=>t({...e,quality:l}),options:[{v:0,label:s("Niedrig","Low"),sub:s("ohne Schatten","no shadows")},{v:1,label:s("Mittel","Medium"),sub:s("Schatten, 4 Lampen","shadows, 4 lamps")},{v:2,label:s("Hoch","High"),sub:s("4K-Schatten, 7 Lampen","4K shadows, 7 lamps")},{v:3,label:s("Extra hoch","Ultra"),sub:s("+ Leuchteffekt, volle Auflösung","+ bloom, full resolution")}]}),E.jsx("p",{className:"np-note",children:s("Schattenauflösung und Lampenzahl gelten ab dem nächsten Match, der Rest sofort.","Shadow resolution and lamp count apply from the next match, the rest right away.")}),E.jsx(Rn,{label:s("Renderauflösung","Render scale"),value:e.scale,min:.5,max:1,step:.05,onChange:l=>t({...e,scale:l}),fmt:l=>`${Math.round(l*100)} %`}),E.jsx(si,{label:s("Auflösung automatisch senken, wenn es ruckelt","Lower resolution automatically when it stutters"),value:e.autoRes,onChange:l=>t({...e,autoRes:l})}),E.jsx(si,{label:s("Schatten","Shadows"),value:e.shadows,onChange:l=>t({...e,shadows:l})}),E.jsx("label",{className:"np-label",children:s("Bildrate begrenzen","Frame rate limit")}),E.jsx(bs,{value:e.fpsCap,onChange:l=>t({...e,fpsCap:l}),options:[{v:0,label:s("Bildschirm","Display")},{v:30,label:"30"},{v:60,label:"60"},{v:120,label:"120"}]}),E.jsx(si,{label:s("Bildrate anzeigen","Show frame rate"),value:e.showFps,onChange:l=>t({...e,showFps:l})})]}),i==="snd"&&E.jsxs(E.Fragment,{children:[E.jsx(Rn,{label:s("Gesamt","Master"),value:e.vol.master,min:0,max:1,step:.05,onChange:l=>t({...e,vol:{...e.vol,master:l}}),fmt:l=>`${Math.round(l*100)} %`}),E.jsx(Rn,{label:s("Effekte","Effects"),value:e.vol.sfx,min:0,max:1,step:.05,onChange:l=>t({...e,vol:{...e.vol,sfx:l}}),fmt:l=>`${Math.round(l*100)} %`}),E.jsx(Rn,{label:s("Musik","Music"),value:e.vol.music,min:0,max:1,step:.05,onChange:l=>t({...e,vol:{...e.vol,music:l}}),fmt:l=>`${Math.round(l*100)} %`}),E.jsx(Rn,{label:s("Umgebung","Ambience"),value:e.vol.amb,min:0,max:1,step:.05,onChange:l=>t({...e,vol:{...e.vol,amb:l}}),fmt:l=>`${Math.round(l*100)} %`}),E.jsx("p",{className:"np-note",children:s("Kopfhörer empfohlen: Schritte und Schüsse kommen räumlich aus ihrer Richtung, hinter Wänden gedämpft.","Headphones recommended: steps and shots come from their direction, muffled behind walls.")})]}),i==="xh"&&E.jsx(g_,{L:s,s:e,set:t}),i==="misc"&&E.jsxs(E.Fragment,{children:[E.jsx("label",{className:"np-label",children:s("Sprache","Language")}),E.jsx(bs,{value:e.lang,onChange:l=>t({...e,lang:l}),options:[{v:"de",label:"Deutsch"},{v:"en",label:"English"}]}),E.jsx(si,{label:s("Farbenblind-Modus","Colour-blind mode"),sub:s("Gegner weiß markiert, Teams mit Formen statt nur Farben","enemies marked white, teams with shapes, not only colours"),value:e.colorblind,onChange:l=>t({...e,colorblind:l})}),E.jsx("button",{className:"np-btn ghost sm",onClick:()=>t({...sr,lang:e.lang}),children:s("Alles zurücksetzen","Reset everything")})]})]}),E.jsx("footer",{children:E.jsx("button",{className:"np-btn primary",onClick:n,children:s("Fertig","Done")})})]})})}function g_({L:s,s:e,set:t}){const n=ke.useRef(null),i=e.crosshair,r=o=>t({...e,crosshair:{...i,...o}});ke.useEffect(()=>{const o=n.current;if(!o)return;let c=0;const l=h=>{c=requestAnimationFrame(l);const d=o.getContext("2d"),u=o.width=o.clientWidth*2,f=o.height=o.clientHeight*2;d.scale(2,2);const p=d.createLinearGradient(0,0,0,f/2);p.addColorStop(0,"#5d7180"),p.addColorStop(1,"#2b3439"),d.fillStyle=p,d.fillRect(0,0,u,f),d.fillStyle="#8a979c",d.fillRect(0,f/4,u/2,f/4);const x=u/4,m=f/4,g=i.dynamic?(Math.sin(h/500)*.5+.5)*12:0,M=i.gap+g,w=i.size,_=i.thick;d.globalAlpha=i.alpha;const y=(b,v,S,I)=>{i.outline&&(d.fillStyle="rgba(0,0,0,0.85)",d.fillRect(b-1,v-1,S+2,I+2)),d.fillStyle=i.color,d.fillRect(b,v,S,I)};y(x-M-w,m-_/2,w,_),y(x+M,m-_/2,w,_),y(x-_/2,m-M-w,_,w),y(x-_/2,m+M,_,w),i.dot&&y(x-_/2,m-_/2,_,_),d.globalAlpha=1};return c=requestAnimationFrame(l),()=>cancelAnimationFrame(c)},[i]);const a=["#5cf2a8","#f2c230","#ffffff","#ff4f6d","#4fd7ff","#ff9a3c","#c77dff"];return E.jsxs("div",{className:"np-xh",children:[E.jsx("canvas",{ref:n,className:"np-xh-prev"}),E.jsxs("div",{children:[E.jsx(Rn,{label:s("Länge","Length"),value:i.size,min:1,max:20,step:1,onChange:o=>r({size:o})}),E.jsx(Rn,{label:s("Dicke","Thickness"),value:i.thick,min:1,max:6,step:.5,onChange:o=>r({thick:o})}),E.jsx(Rn,{label:s("Abstand","Gap"),value:i.gap,min:0,max:14,step:1,onChange:o=>r({gap:o})}),E.jsx(Rn,{label:s("Deckkraft","Opacity"),value:i.alpha,min:.2,max:1,step:.05,onChange:o=>r({alpha:o}),fmt:o=>`${Math.round(o*100)} %`}),E.jsxs("div",{className:"np-colors",children:[a.map(o=>E.jsx("button",{style:{background:o},className:i.color===o?"on":"","aria-label":o,onClick:()=>r({color:o})},o)),E.jsx("input",{type:"color",value:i.color,onChange:o=>r({color:o.target.value}),"aria-label":s("Eigene Farbe","Custom colour")})]}),E.jsx(si,{label:s("Punkt in der Mitte","Centre dot"),value:i.dot,onChange:o=>r({dot:o})}),E.jsx(si,{label:s("Umriss","Outline"),value:i.outline,onChange:o=>r({outline:o})}),E.jsx(si,{label:s("Dynamisch (zeigt Streuung)","Dynamic (shows spread)"),value:i.dynamic,onChange:o=>r({dynamic:o})}),E.jsx(si,{label:s("Streukreis einblenden","Show spread circle"),value:e.showSpread,onChange:o=>t({...e,showSpread:o})})]})]})}const x_=["moewe","krabbe","anker","stint","kescher","lotse","brecher","dorn","leuchtturm","walross"],ha=[{...Oa[0],id:0,name:"Werkslack",en:"Factory paint",xp:0},...Oa];function v_({L:s,profile:e,setProfile:t,onBack:n,lang:i}){const[r,a]=ke.useState("lotse"),[o,c]=ke.useState(e.equipped[r]??0),l=ke.useRef(null),h=ke.useRef(null),d=ke.useRef({on:!1,x:0,rot:.6,vel:0});ke.useEffect(()=>c(e.equipped[r]??0),[r]),ke.useEffect(()=>{const x=l.current;if(!x)return;let m;try{m=new lc({canvas:x,antialias:!0,alpha:!0})}catch{return}m.setPixelRatio(Math.min(2,devicePixelRatio)),m.toneMapping=Is,m.outputColorSpace=Bt;const g=new Ts,M=new ji(m);g.environment=M.fromScene(new vd,.04).texture,M.dispose();const w=new Ps(16765608,2.2);w.position.set(-2,3,2),g.add(w);const _=new Ps(8370431,1.6);_.position.set(2,1,-2),g.add(_);const y=new mn(30,1,.01,20);y.position.set(0,.12,1.55),y.lookAt(0,0,0);const b=new ot;g.add(b),h.current={r:m,s:g,c:y,holder:b};let v=0;const S=I=>{v=requestAnimationFrame(S);const C=x.clientWidth,D=x.clientHeight;x.width!==Math.round(C*m.getPixelRatio())&&(m.setSize(C,D,!1),y.aspect=C/D,y.updateProjectionMatrix());const U=d.current;U.on||(U.vel*=.95,U.rot+=U.vel+.004),b.rotation.y=U.rot,b.rotation.x=Math.sin(I/1800)*.06,Td(I/1e3),m.render(g,y)};return v=requestAnimationFrame(S),()=>{cancelAnimationFrame(v),m.dispose(),h.current=null}},[]),ke.useEffect(()=>{const x=h.current;if(!x)return;x.holder.clear();const m=Ya(r,o,e.seeds[r]??.37),g=new di().setFromObject(m),M=g.getSize(new k),w=g.getCenter(new k);m.position.sub(w);const _=.9/Math.max(M.x,M.y,M.z),y=new ot;y.add(m),y.scale.setScalar(_),y.rotation.y=Math.PI/2,x.holder.add(y)},[r,o,e.seeds]);const u=ha.find(x=>x.id===o)??ha[0],f=e.xp>=u.xp,p=(e.equipped[r]??0)===o;return E.jsx("div",{className:"np-screen",children:E.jsxs("div",{className:"np-panel np-inv",children:[E.jsxs("header",{children:[E.jsx("h2",{children:s("Inventar","Inventory")}),E.jsxs("span",{className:"np-chip",children:[e.xp," XP"]})]}),E.jsxs("div",{className:"np-inv-body",children:[E.jsx("div",{className:"np-inv-list",children:x_.map(x=>{var m;return E.jsxs("button",{className:x===r?"on":"",onClick:()=>a(x),children:[Ls(x)&&E.jsx("img",{className:"np-ico",src:Ls(x),alt:""}),Le[x].name,E.jsxs("small",{children:[Sd[Le[x].kind][i==="en"?1:0]," · ",(m=ha.find(g=>g.id===(e.equipped[x]??0)))==null?void 0:m[i==="en"?"en":"name"]]})]},x)})}),E.jsxs("div",{className:"np-inv-stage",children:[E.jsx("canvas",{ref:l,className:"np-inv-canvas",onPointerDown:x=>{d.current.on=!0,d.current.x=x.clientX,x.target.setPointerCapture(x.pointerId)},onPointerMove:x=>{const m=d.current;if(!m.on)return;const g=(x.clientX-m.x)*.01;m.rot+=g,m.vel=g,m.x=x.clientX},onPointerUp:()=>{d.current.on=!1}}),E.jsxs("div",{className:"np-inv-info",children:[E.jsxs("b",{children:[Le[r].name," | ",i==="en"?u.en:u.name]}),E.jsxs("span",{style:{color:nu[u.tier]},children:[i==="en"?iu[u.tier]:u.tier,u.animated?s(" · bewegt"," · animated"):""]}),f?E.jsx("button",{className:"np-btn primary sm",disabled:p,onClick:()=>t({...e,equipped:{...e.equipped,[r]:o}}),children:p?s("Ausgerüstet","Equipped"):s("Ausrüsten","Equip")}):E.jsx("span",{className:"np-chip",children:s(`Ab ${u.xp} XP`,`From ${u.xp} XP`)}),E.jsx("small",{className:"np-muted",children:s("Ziehen zum Drehen","Drag to rotate")})]})]}),E.jsx("div",{className:"np-inv-skins",children:ha.map(x=>E.jsxs("button",{className:`${x.id===o?"on":""} ${e.xp>=x.xp?"":"locked"}`,style:{"--tc":nu[x.tier]},onClick:()=>c(x.id),children:[E.jsx("b",{children:i==="en"?x.en:x.name}),E.jsx("small",{children:e.xp>=x.xp?i==="en"?iu[x.tier]:x.tier:`${x.xp} XP`})]},x.id))})]}),E.jsxs("div",{className:"np-inv-extra",children:[E.jsxs("div",{children:[E.jsx("div",{className:"np-kicker",children:s("Messer","Knife")}),E.jsx("div",{className:"np-seg",children:wd.map(x=>E.jsxs("button",{className:e.knife===x.id?"on":"",disabled:e.xp<x.xp,onClick:()=>t({...e,knife:x.id}),children:[i==="en"?x.en:x.name,E.jsx("small",{children:e.xp<x.xp?`${x.xp} XP`:""})]},x.id))})]}),E.jsxs("div",{children:[E.jsx("div",{className:"np-kicker",children:s("Handschuhe","Gloves")}),E.jsx("div",{className:"np-seg",children:Ed.map(x=>E.jsxs("button",{className:e.glove===x.id?"on":"",disabled:e.xp<x.xp,onClick:()=>t({...e,glove:x.id}),children:[i==="en"?x.en:x.name,E.jsx("small",{children:e.xp<x.xp?`${x.xp} XP`:""})]},x.id))})]})]}),E.jsxs("footer",{children:[E.jsx("span",{className:"np-muted",children:s("XP gibt es für jedes Match: Treffer, Runden, Siege. Alles bleibt auf diesem Gerät.","XP comes from every match: kills, rounds, wins. Everything stays on this device.")}),E.jsx("button",{className:"np-btn primary",onClick:n,children:s("Fertig","Done")})]})]})})}function __({eng:s,s:e,onBuy:t,onScore:n,onPause:i,h:r}){const a=ke.useRef(null),o=ke.useRef(null),[c,l]=ke.useState(null),h=()=>{var p;return(p=s.current)==null?void 0:p.touch},d=(p,x)=>{const m=s.current;if(!m)return;const g=.0042*e.sens*(m.isScoped()?.4:1);m.yaw-=p*g,m.pitch=Math.max(-1.5,Math.min(1.5,m.pitch-x*g*(e.invertY?-1:1))),m.mdx+=p*.6,m.mdy+=x*.6},u=(p,x,m,g)=>E.jsx("button",{className:`np-tb ${x}`,onPointerDown:M=>{var w,_,y;M.preventDefault(),(_=(w=M.target).setPointerCapture)==null||_.call(w,M.pointerId),(y=s.current)==null||y.ensureAudio(),m()},onPointerUp:()=>g==null?void 0:g(),onPointerCancel:()=>g==null?void 0:g(),children:p}),f=p=>[()=>{const x=h();x&&(x[p]=!0)},()=>{const x=h();x&&(x[p]=!1)}];return E.jsxs("div",{className:"np-touchui",children:[E.jsx("div",{className:"np-stick-zone",onPointerDown:p=>{var x;a.current={id:p.pointerId,x:p.clientX,y:p.clientY},p.target.setPointerCapture(p.pointerId),l({x:p.clientX,y:p.clientY,bx:p.clientX,by:p.clientY}),(x=s.current)==null||x.ensureAudio()},onPointerMove:p=>{const x=a.current;if(!x||x.id!==p.pointerId)return;let m=p.clientX-x.x,g=p.clientY-x.y;const M=Math.hypot(m,g),w=56;M>w&&(m*=w/M,g*=w/M);const _=h();_&&(_.mx=m/w,_.my=g/w),l({x:x.x+m,y:x.y+g,bx:x.x,by:x.y})},onPointerUp:()=>{a.current=null;const p=h();p&&(p.mx=0,p.my=0),l(null)},onPointerCancel:()=>{a.current=null;const p=h();p&&(p.mx=0,p.my=0),l(null)},children:c?E.jsxs(E.Fragment,{children:[E.jsx("i",{className:"np-stick-base",style:{left:c.bx,top:c.by}}),E.jsx("i",{className:"np-stick-knob",style:{left:c.x,top:c.y}})]}):E.jsx("span",{className:"np-stick-hint",children:"⇆"})}),E.jsx("div",{className:"np-look-zone",onPointerDown:p=>{o.current={id:p.pointerId,x:p.clientX,y:p.clientY},p.target.setPointerCapture(p.pointerId)},onPointerMove:p=>{const x=o.current;!x||x.id!==p.pointerId||(d(p.clientX-x.x,p.clientY-x.y),x.x=p.clientX,x.y=p.clientY)},onPointerUp:()=>{o.current=null},onPointerCancel:()=>{o.current=null}}),E.jsxs("div",{className:"np-tbtns",children:[E.jsx(M_,{eng:s,lookMove:d}),u("◎","alt",...f("alt")),u("⤒","jump",...f("jump")),u("⤓","crouch",...f("crouch")),u("R","reload",...f("reload")),u("E","use",...f("use")),u("⇄","swap",()=>{const p=s.current,x=p==null?void 0:p.me;if(!p||!x)return;const m=[1,2,3,4,5].filter(g=>g===1?!!x.primary:g===2?!!x.secondary:g===4?x.nades.length>0:g===5?x.resonator:!0);p.pendingSlot=m[(m.indexOf(x.slot)+1)%m.length],p.pendingSlot===4&&x.nades.length&&(x.input.nade=x.nades[0])})]}),E.jsxs("div",{className:"np-tmenu",children:[r.canBuy&&r.mode!=="train"&&u("Kauf","sm",t),u("Tab","sm",()=>n(!0),()=>n(!1)),u("❚❚","sm",i)]})]})}function M_({eng:s,lookMove:e}){const t=ke.useRef(null);return E.jsx("button",{className:"np-tb fire",onPointerDown:n=>{var r,a;n.preventDefault(),t.current={id:n.pointerId,x:n.clientX,y:n.clientY},n.target.setPointerCapture(n.pointerId);const i=(r=s.current)==null?void 0:r.touch;i&&(i.fire=!0),(a=s.current)==null||a.ensureAudio()},onPointerMove:n=>{const i=t.current;!i||i.id!==n.pointerId||(e(n.clientX-i.x,n.clientY-i.y),i.x=n.clientX,i.y=n.clientY)},onPointerUp:()=>{var i;t.current=null;const n=(i=s.current)==null?void 0:i.touch;n&&(n.fire=!1)},onPointerCancel:()=>{var i;t.current=null;const n=(i=s.current)==null?void 0:i.touch;n&&(n.fire=!1)},children:"✦"})}export{w_ as default};
