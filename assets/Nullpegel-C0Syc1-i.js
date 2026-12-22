var Td=Object.defineProperty;var Ad=(s,e,t)=>e in s?Td(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t;var R=(s,e,t)=>Ad(s,typeof e!="symbol"?e+"":e,t);import{b_ as Rd,j as b}from"./ui-0-GKoS4b.js";import{u as Cd,r as Oe,b as Pd}from"./react-D2PyqelH.js";/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const yl="188",Nd=0,gc=1,Ld=2,$s=1,Id=2,Ws=3,Di=0,jt=1,Pn=2,Pi=0,Ni=1,mi=2,xc=3,vc=4,Dd=5,us=100,Ud=101,Fd=102,zd=103,kd=104,Od=200,Bd=201,Gd=202,Hd=203,au=204,ou=205,Vd=206,Wd=207,Xd=208,qd=209,jd=210,Yd=211,$d=212,Kd=213,Zd=214,Ao=0,Ro=1,Co=2,Qs=3,Po=4,No=5,Lo=6,Io=7,Sl=0,Jd=1,Qd=2,ei=0,bl=1,wl=2,El=3,Es=4,Tl=5,Al=6,Rl=7,lu=300,xi=301,Ui=302,ta=303,na=304,er=1e3,Jn=1001,Do=1002,Dt=1003,Ba=1004,_c=1005,rn=1006,ef=1007,gs=1008,fn=1009,cu=1010,hu=1011,tr=1012,Cl=1013,Bn=1014,pn=1015,on=1016,Pl=1017,Nl=1018,xs=1020,uu=35902,du=35899,fu=1021,pu=1022,On=1023,ni=1026,Yn=1027,Ca=1028,Ll=1029,Fi=1030,Il=1031,Dl=1033,ia=33776,sa=33777,ra=33778,aa=33779,Uo=35840,Fo=35841,zo=35842,ko=35843,Oo=36196,Bo=37492,Go=37496,Ho=37488,Vo=37489,ma=37490,Wo=37491,Xo=37808,qo=37809,jo=37810,Yo=37811,$o=37812,Ko=37813,Zo=37814,Jo=37815,Qo=37816,el=37817,tl=37818,nl=37819,il=37820,sl=37821,rl=36492,al=36494,ol=36495,ll=36283,cl=36284,ga=36285,hl=36286,tf=3200,xa=0,nf=1,$n="",Ft="srgb",va="srgb-linear",_a="linear",Mt="srgb",Ga=7680,sf=519,rf=512,af=513,of=514,mu=515,lf=516,cf=517,gu=518,xu=519,vu=35044,Mc="300 es",Nn=2e3,nr=2001;function hf(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function Ma(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function uf(){const s=Ma("canvas");return s.style.display="block",s}const yc={};function ya(...s){const e="THREE."+s.shift();console.log(e,...s)}function _u(s){const e=s[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=s[1];t&&t.isStackTrace?s[0]+=" "+t.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function $e(...s){s=_u(s);const e="THREE."+s.shift();{const t=s[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...s)}}function mt(...s){s=_u(s);const e="THREE."+s.shift();{const t=s[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...s)}}function Qn(...s){const e=s.join(" ");e in yc||(yc[e]=!0,$e(...s))}function df(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const ff={[Ao]:Ao,[Co]:Lo,[Po]:Po,[Qs]:No,[Ro]:Ro,[Lo]:Co,[Io]:Io,[No]:Qs};class Oi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const i=n[e];if(i!==void 0){const r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,e);e.target=null}}}const Kt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ha=Math.PI/180,ul=180/Math.PI;function vi(){const s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Kt[s&255]+Kt[s>>8&255]+Kt[s>>16&255]+Kt[s>>24&255]+"-"+Kt[e&255]+Kt[e>>8&255]+"-"+Kt[e>>16&15|64]+Kt[e>>24&255]+"-"+Kt[t&63|128]+Kt[t>>8&255]+"-"+Kt[t>>16&255]+Kt[t>>24&255]+Kt[n&255]+Kt[n>>8&255]+Kt[n>>16&255]+Kt[n>>24&255]).toLowerCase()}function st(s,e,t){return Math.max(e,Math.min(t,s))}function pf(s,e){return(s%e+e)%e}function Va(s,e,t){return(1-t)*s+t*e}function dl(s){return Math.pow(2,Math.floor(Math.log2(s)))}function Pa(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Mu(s,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return s;const t=Pa(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/t,-1)}function yu(s,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return s;const t=Pa(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*t)}const tc=class tc{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(st(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*i+e.x,this.y=r*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};tc.prototype.isVector2=!0;let re=tc;class Bi{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,a,o){let c=n[i+0],l=n[i+1],u=n[i+2],d=n[i+3],h=r[a+0],f=r[a+1],p=r[a+2],g=r[a+3];if(d!==g||c!==h||l!==f||u!==p){let m=c*h+l*f+u*p+d*g;m<0&&(h=-h,f=-f,p=-p,g=-g,m=-m);let x=1-o;if(m<.9995){const _=Math.acos(m),y=Math.sin(_);x=Math.sin(x*_)/y,o=Math.sin(o*_)/y,c=c*x+h*o,l=l*x+f*o,u=u*x+p*o,d=d*x+g*o}else{c=c*x+h*o,l=l*x+f*o,u=u*x+p*o,d=d*x+g*o;const _=1/Math.sqrt(c*c+l*l+u*u+d*d);c*=_,l*=_,u*=_,d*=_}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,i,r,a){const o=n[i],c=n[i+1],l=n[i+2],u=n[i+3],d=r[a],h=r[a+1],f=r[a+2],p=r[a+3];return e[t]=o*p+u*d+c*f-l*h,e[t+1]=c*p+u*h+l*d-o*f,e[t+2]=l*p+u*f+o*h-c*d,e[t+3]=u*p-o*d-c*h-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),u=o(i/2),d=o(r/2),h=c(n/2),f=c(i/2),p=c(r/2);switch(a){case"XYZ":this._x=h*u*d+l*f*p,this._y=l*f*d-h*u*p,this._z=l*u*p+h*f*d,this._w=l*u*d-h*f*p;break;case"YXZ":this._x=h*u*d+l*f*p,this._y=l*f*d-h*u*p,this._z=l*u*p-h*f*d,this._w=l*u*d+h*f*p;break;case"ZXY":this._x=h*u*d-l*f*p,this._y=l*f*d+h*u*p,this._z=l*u*p+h*f*d,this._w=l*u*d-h*f*p;break;case"ZYX":this._x=h*u*d-l*f*p,this._y=l*f*d+h*u*p,this._z=l*u*p-h*f*d,this._w=l*u*d+h*f*p;break;case"YZX":this._x=h*u*d+l*f*p,this._y=l*f*d+h*u*p,this._z=l*u*p-h*f*d,this._w=l*u*d-h*f*p;break;case"XZY":this._x=h*u*d-l*f*p,this._y=l*f*d-h*u*p,this._z=l*u*p+h*f*d,this._w=l*u*d+h*f*p;break;default:$e("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],u=t[6],d=t[10],h=n+o+d;if(h>0){const f=.5/Math.sqrt(h+1);this._w=.25/f,this._x=(u-c)*f,this._y=(r-l)*f,this._z=(a-i)*f}else if(n>o&&n>d){const f=2*Math.sqrt(1+n-o-d);this._w=(u-c)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+l)/f}else if(o>d){const f=2*Math.sqrt(1+o-n-d);this._w=(r-l)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(c+u)/f}else{const f=2*Math.sqrt(1+d-n-o);this._w=(a-i)/f,this._x=(r+l)/f,this._y=(c+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(st(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+a*o+i*l-r*c,this._y=i*u+a*c+r*o-n*l,this._z=r*u+a*l+n*c-i*o,this._w=a*u-n*o-i*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,i=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){const l=Math.acos(o),u=Math.sin(l);c=Math.sin(c*l)/u,t=Math.sin(t*l)/u,this._x=this._x*c+n*t,this._y=this._y*c+i*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+i*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const nc=class nc{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Sc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Sc.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*i-o*n),u=2*(o*t-r*i),d=2*(r*n-a*t);return this.x=t+c*l+a*d-o*u,this.y=n+c*u+o*l-r*d,this.z=i+c*d+r*u-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this.z=st(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this.z=st(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=i*c-r*o,this.y=r*a-n*c,this.z=n*o-i*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Wa.copy(this).projectOnVector(e),this.sub(Wa)}reflect(e){return this.sub(Wa.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(st(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};nc.prototype.isVector3=!0;let k=nc;const Wa=new k,Sc=new Bi,ic=class ic{constructor(e,t,n,i,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,c,l)}set(e,t,n,i,r,a,o,c,l){const u=this.elements;return u[0]=e,u[1]=i,u[2]=o,u[3]=t,u[4]=r,u[5]=c,u[6]=n,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],u=n[4],d=n[7],h=n[2],f=n[5],p=n[8],g=i[0],m=i[3],x=i[6],_=i[1],y=i[4],M=i[7],E=i[2],w=i[5],v=i[8];return r[0]=a*g+o*_+c*E,r[3]=a*m+o*y+c*w,r[6]=a*x+o*M+c*v,r[1]=l*g+u*_+d*E,r[4]=l*m+u*y+d*w,r[7]=l*x+u*M+d*v,r[2]=h*g+f*_+p*E,r[5]=h*m+f*y+p*w,r[8]=h*x+f*M+p*v,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8];return t*a*u-t*o*l-n*r*u+n*o*c+i*r*l-i*a*c}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],d=u*a-o*l,h=o*c-u*r,f=l*r-a*c,p=t*d+n*h+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/p;return e[0]=d*g,e[1]=(i*l-u*n)*g,e[2]=(o*n-i*a)*g,e[3]=h*g,e[4]=(u*t-i*c)*g,e[5]=(i*r-o*t)*g,e[6]=f*g,e[7]=(n*c-l*t)*g,e[8]=(a*t-n*r)*g,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,a,o){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-i*l,i*c,-i*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return Qn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Xa.makeScale(e,t)),this}rotate(e){return Qn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Xa.makeRotation(-e)),this}translate(e,t){return Qn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Xa.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};ic.prototype.isMatrix3=!0;let Ze=ic;const Xa=new Ze,bc=new Ze().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),wc=new Ze().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function mf(){const s={enabled:!0,workingColorSpace:va,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Mt&&(i.r=ti(i.r),i.g=ti(i.g),i.b=ti(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Mt&&(i.r=ps(i.r),i.g=ps(i.g),i.b=ps(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===$n?_a:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[va]:{primaries:e,whitePoint:n,transfer:_a,toXYZ:bc,fromXYZ:wc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ft},outputColorSpaceConfig:{drawingBufferColorSpace:Ft}},[Ft]:{primaries:e,whitePoint:n,transfer:Mt,toXYZ:bc,fromXYZ:wc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ft}}}),s}const ut=mf();function ti(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function ps(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Wi;class gf{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Wi===void 0&&(Wi=Ma("canvas")),Wi.width=e.width,Wi.height=e.height;const i=Wi.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Wi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Ma("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=ti(r[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ti(t[n]/255)*255):t[n]=ti(t[n]);return{data:t,width:e.width,height:e.height}}else return $e("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let xf=0;class Ul{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xf++}),this.uuid=vi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(qa(i[a].image)):r.push(qa(i[a]))}else r=qa(i);n.url=r}return t||(e.images[this.uuid]=n),n}}function qa(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?gf.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:($e("Texture: Unable to serialize Texture."),{})}let vf=0;const ja=new k;class Qt extends Oi{constructor(e=Qt.DEFAULT_IMAGE,t=Qt.DEFAULT_MAPPING,n=Jn,i=Jn,r=rn,a=gs,o=On,c=fn,l=Qt.DEFAULT_ANISOTROPY,u=$n){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:vf++}),this.uuid=vi(),this.name="",this.source=new Ul(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new re(0,0),this.repeat=new re(1,1),this.center=new re(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ze,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ja).x}get height(){return this.source.getSize(ja).y}get depth(){return this.source.getSize(ja).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){$e(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){$e(`Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==lu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case er:e.x=e.x-Math.floor(e.x);break;case Jn:e.x=e.x<0?0:1;break;case Do:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case er:e.y=e.y-Math.floor(e.y);break;case Jn:e.y=e.y<0?0:1;break;case Do:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Qt.DEFAULT_IMAGE=null;Qt.DEFAULT_MAPPING=lu;Qt.DEFAULT_ANISOTROPY=1;const sc=class sc{constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){const t=st(e.w,-1,1);this.w=2*Math.acos(t);const n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r;const c=e.elements,l=c[0],u=c[4],d=c[8],h=c[1],f=c[5],p=c[9],g=c[2],m=c[6],x=c[10];if(Math.abs(u-h)<.01&&Math.abs(d-g)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+g)<.1&&Math.abs(p+m)<.1&&Math.abs(l+f+x-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const y=(l+1)/2,M=(f+1)/2,E=(x+1)/2,w=(u+h)/4,v=(d+g)/4,S=(p+m)/4;return y>M&&y>E?y<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(y),i=w/n,r=v/n):M>E?M<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(M),n=w/i,r=S/i):E<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(E),n=v/r,i=S/r),this.set(n,i,r,t),this}let _=Math.sqrt((m-p)*(m-p)+(d-g)*(d-g)+(h-u)*(h-u));return Math.abs(_)<.001&&(_=1),this.x=(m-p)/_,this.y=(d-g)/_,this.z=(h-u)/_,this.w=Math.acos((l+f+x-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this.z=st(this.z,e.z,t.z),this.w=st(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this.z=st(this.z,e,t),this.w=st(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(st(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};sc.prototype.isVector4=!0;let Pt=sc;class _f extends Oi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:rn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Pt(0,0,e,t),this.scissorTest=!1,this.viewport=new Pt(0,0,e,t),this.textures=[];const i=n.count;for(let r=0;r<i;r++)this.textures[r]=new Qt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:rn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){const o=this.textures[r],c=o.images?o.images[0]:o.image;c.width=e,c.height=t,c.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}const i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=e,i.image.height=t,i.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const i=Object.assign({},e.textures[t].image);this.textures[t].source=new Ul(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){const t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ln extends _f{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Su extends Qt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Mf extends Qt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}const Ra=class Ra{constructor(e,t,n,i,r,a,o,c,l,u,d,h,f,p,g,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,c,l,u,d,h,f,p,g,m)}set(e,t,n,i,r,a,o,c,l,u,d,h,f,p,g,m){const x=this.elements;return x[0]=e,x[4]=t,x[8]=n,x[12]=i,x[1]=r,x[5]=a,x[9]=o,x[13]=c,x[2]=l,x[6]=u,x[10]=d,x[14]=h,x[3]=f,x[7]=p,x[11]=g,x[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ra().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,n=e.elements,i=1/Xi.setFromMatrixColumn(e,0).length(),r=1/Xi.setFromMatrixColumn(e,1).length(),a=1/Xi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,i=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(i),l=Math.sin(i),u=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){const h=a*u,f=a*d,p=o*u,g=o*d;t[0]=c*u,t[4]=-c*d,t[8]=l,t[1]=f+p*l,t[5]=h-g*l,t[9]=-o*c,t[2]=g-h*l,t[6]=p+f*l,t[10]=a*c}else if(e.order==="YXZ"){const h=c*u,f=c*d,p=l*u,g=l*d;t[0]=h+g*o,t[4]=p*o-f,t[8]=a*l,t[1]=a*d,t[5]=a*u,t[9]=-o,t[2]=f*o-p,t[6]=g+h*o,t[10]=a*c}else if(e.order==="ZXY"){const h=c*u,f=c*d,p=l*u,g=l*d;t[0]=h-g*o,t[4]=-a*d,t[8]=p+f*o,t[1]=f+p*o,t[5]=a*u,t[9]=g-h*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){const h=a*u,f=a*d,p=o*u,g=o*d;t[0]=c*u,t[4]=p*l-f,t[8]=h*l+g,t[1]=c*d,t[5]=g*l+h,t[9]=f*l-p,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){const h=a*c,f=a*l,p=o*c,g=o*l;t[0]=c*u,t[4]=g-h*d,t[8]=p*d+f,t[1]=d,t[5]=a*u,t[9]=-o*u,t[2]=-l*u,t[6]=f*d+p,t[10]=h-g*d}else if(e.order==="XZY"){const h=a*c,f=a*l,p=o*c,g=o*l;t[0]=c*u,t[4]=-d,t[8]=l*u,t[1]=h*d+g,t[5]=a*u,t[9]=f*d-p,t[2]=p*d-f,t[6]=o*u,t[10]=g*d+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(yf,e,Sf)}lookAt(e,t,n){const i=this.elements;return un.subVectors(e,t),un.lengthSq()===0&&(un.z=1),un.normalize(),oi.crossVectors(n,un),oi.lengthSq()===0&&(Math.abs(n.z)===1?un.x+=1e-4:un.z+=1e-4,un.normalize(),oi.crossVectors(n,un)),oi.normalize(),pr.crossVectors(un,oi),i[0]=oi.x,i[4]=pr.x,i[8]=un.x,i[1]=oi.y,i[5]=pr.y,i[9]=un.y,i[2]=oi.z,i[6]=pr.z,i[10]=un.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],u=n[1],d=n[5],h=n[9],f=n[13],p=n[2],g=n[6],m=n[10],x=n[14],_=n[3],y=n[7],M=n[11],E=n[15],w=i[0],v=i[4],S=i[8],L=i[12],C=i[1],D=i[5],O=i[9],I=i[13],U=i[2],P=i[6],B=i[10],G=i[14],q=i[3],X=i[7],ie=i[11],ue=i[15];return r[0]=a*w+o*C+c*U+l*q,r[4]=a*v+o*D+c*P+l*X,r[8]=a*S+o*O+c*B+l*ie,r[12]=a*L+o*I+c*G+l*ue,r[1]=u*w+d*C+h*U+f*q,r[5]=u*v+d*D+h*P+f*X,r[9]=u*S+d*O+h*B+f*ie,r[13]=u*L+d*I+h*G+f*ue,r[2]=p*w+g*C+m*U+x*q,r[6]=p*v+g*D+m*P+x*X,r[10]=p*S+g*O+m*B+x*ie,r[14]=p*L+g*I+m*G+x*ue,r[3]=_*w+y*C+M*U+E*q,r[7]=_*v+y*D+M*P+E*X,r[11]=_*S+y*O+M*B+E*ie,r[15]=_*L+y*I+M*G+E*ue,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],u=e[2],d=e[6],h=e[10],f=e[14],p=e[3],g=e[7],m=e[11],x=e[15],_=c*f-l*h,y=o*f-l*d,M=o*h-c*d,E=a*f-l*u,w=a*h-c*u,v=a*d-o*u;return t*(g*_-m*y+x*M)-n*(p*_-m*E+x*w)+i*(p*y-g*E+x*v)-r*(p*M-g*w+m*v)}determinantAffine(){const e=this.elements,t=e[0],n=e[4],i=e[8],r=e[1],a=e[5],o=e[9],c=e[2],l=e[6],u=e[10];return t*(a*u-o*l)-n*(r*u-o*c)+i*(r*l-a*c)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],d=e[9],h=e[10],f=e[11],p=e[12],g=e[13],m=e[14],x=e[15],_=t*o-n*a,y=t*c-i*a,M=t*l-r*a,E=n*c-i*o,w=n*l-r*o,v=i*l-r*c,S=u*g-d*p,L=u*m-h*p,C=u*x-f*p,D=d*m-h*g,O=d*x-f*g,I=h*x-f*m,U=_*I-y*O+M*D+E*C-w*L+v*S;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const P=1/U;return e[0]=(o*I-c*O+l*D)*P,e[1]=(i*O-n*I-r*D)*P,e[2]=(g*v-m*w+x*E)*P,e[3]=(h*w-d*v-f*E)*P,e[4]=(c*C-a*I-l*L)*P,e[5]=(t*I-i*C+r*L)*P,e[6]=(m*M-p*v-x*y)*P,e[7]=(u*v-h*M+f*y)*P,e[8]=(a*O-o*C+l*S)*P,e[9]=(n*C-t*O-r*S)*P,e[10]=(p*w-g*M+x*_)*P,e[11]=(d*M-u*w-f*_)*P,e[12]=(o*L-a*D-c*S)*P,e[13]=(t*D-n*L+i*S)*P,e[14]=(g*y-p*E-m*_)*P,e[15]=(u*E-d*y+h*_)*P,this}scale(e){const t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),i=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,u=r*o;return this.set(l*a+n,l*o-i*c,l*c+i*o,0,l*o+i*c,u*o+n,u*c-i*a,0,l*c-i*o,u*c+i*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,a){return this.set(1,n,r,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){const i=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,u=a+a,d=o+o,h=r*l,f=r*u,p=r*d,g=a*u,m=a*d,x=o*d,_=c*l,y=c*u,M=c*d,E=n.x,w=n.y,v=n.z;return i[0]=(1-(g+x))*E,i[1]=(f+M)*E,i[2]=(p-y)*E,i[3]=0,i[4]=(f-M)*w,i[5]=(1-(h+x))*w,i[6]=(m+_)*w,i[7]=0,i[8]=(p+y)*v,i[9]=(m-_)*v,i[10]=(1-(h+g))*v,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){const i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Xi.set(i[0],i[1],i[2]).length();const o=Xi.set(i[4],i[5],i[6]).length(),c=Xi.set(i[8],i[9],i[10]).length();r<0&&(a=-a),bn.copy(this);const l=1/a,u=1/o,d=1/c;return bn.elements[0]*=l,bn.elements[1]*=l,bn.elements[2]*=l,bn.elements[4]*=u,bn.elements[5]*=u,bn.elements[6]*=u,bn.elements[8]*=d,bn.elements[9]*=d,bn.elements[10]*=d,t.setFromRotationMatrix(bn),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,i,r,a,o=Nn,c=!1){const l=this.elements,u=2*r/(t-e),d=2*r/(n-i),h=(t+e)/(t-e),f=(n+i)/(n-i);let p,g;if(c)p=r/(a-r),g=a*r/(a-r);else if(o===Nn)p=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===nr)p=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=d,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,r,a,o=Nn,c=!1){const l=this.elements,u=2/(t-e),d=2/(n-i),h=-(t+e)/(t-e),f=-(n+i)/(n-i);let p,g;if(c)p=1/(a-r),g=a/(a-r);else if(o===Nn)p=-2/(a-r),g=-(a+r)/(a-r);else if(o===nr)p=-1/(a-r),g=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=h,l[1]=0,l[5]=d,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Ra.prototype.isMatrix4=!0;let _t=Ra;const Xi=new k,bn=new _t,yf=new k(0,0,0),Sf=new k(1,1,1),oi=new k,pr=new k,un=new k,Ec=new _t,Tc=new Bi;class ii{constructor(e=0,t=0,n=0,i=ii.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const i=e.elements,r=i[0],a=i[4],o=i[8],c=i[1],l=i[5],u=i[9],d=i[2],h=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(st(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,l),this._z=0);break;case"YXZ":this._x=Math.asin(-st(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(st(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-st(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(st(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-st(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:$e("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ec.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ec,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Tc.setFromEuler(this),this.setFromQuaternion(Tc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ii.DEFAULT_ORDER="XYZ";class bu{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let bf=0;const Ac=new k,qi=new Bi,Vn=new _t,mr=new k,Ls=new k,wf=new k,Ef=new Bi,Rc=new k(1,0,0),Cc=new k(0,1,0),Pc=new k(0,0,1),Nc={type:"added"},Tf={type:"removed"},ji={type:"childadded",child:null},Ya={type:"childremoved",child:null};let $a=!0,Ka=!0;class Ht extends Oi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:bf++}),this.uuid=vi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ht.DEFAULT_UP.clone();const e=new k,t=new ii,n=new Bi,i=new k(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new _t},normalMatrix:{value:new Ze}}),this.matrix=new _t,this.matrixWorld=new _t,this.matrixAutoUpdate=$a,this.matrixWorldAutoUpdate=Ka,this.matrixWorldNeedsUpdate=!1,this.layers=new bu,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return qi.setFromAxisAngle(e,t),this.quaternion.multiply(qi),this}rotateOnWorldAxis(e,t){return qi.setFromAxisAngle(e,t),this.quaternion.premultiply(qi),this}rotateX(e){return this.rotateOnAxis(Rc,e)}rotateY(e){return this.rotateOnAxis(Cc,e)}rotateZ(e){return this.rotateOnAxis(Pc,e)}translateOnAxis(e,t){return Ac.copy(e).applyQuaternion(this.quaternion),this.position.add(Ac.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Rc,e)}translateY(e){return this.translateOnAxis(Cc,e)}translateZ(e){return this.translateOnAxis(Pc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Vn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?mr.copy(e):mr.set(e,t,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Ls.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vn.lookAt(Ls,mr,this.up):Vn.lookAt(mr,Ls,this.up),this.quaternion.setFromRotationMatrix(Vn),i&&(Vn.extractRotation(i.matrixWorld),qi.setFromRotationMatrix(Vn),this.quaternion.premultiply(qi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(mt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Nc),ji.child=e,this.dispatchEvent(ji),ji.child=null):mt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Tf),Ya.child=e,this.dispatchEvent(Ya),Ya.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Vn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Vn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Vn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Nc),ji.child=e,this.dispatchEvent(ji),ji.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ls,e,wf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ls,Ef,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,n=e.y,i=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*i,r[13]+=n-r[1]*t-r[5]*n-r[9]*i,r[14]+=i-r[2]*t-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){const i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){const r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){const d=c[l];r(e.shapes,d)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));i.material=o}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];i.animations.push(r(e.animations,c))}}if(t){const o=a(e.geometries),c=a(e.materials),l=a(e.textures),u=a(e.images),d=a(e.shapes),h=a(e.skeletons),f=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),d.length>0&&(n.shapes=d),h.length>0&&(n.skeletons=h),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){const c=[];for(const l in o){const u=o[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const i=e.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Qn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),$a}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Qn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),$a=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Qn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Ka}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Qn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Ka=e}}Ht.DEFAULT_UP=new k(0,1,0);class yt extends Ht{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Af={type:"move"};class Za{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new yt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new yt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new yt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(const g of e.hand.values()){const m=t.getJointPose(g,n),x=this._getHandJoint(l,g);m!==null&&(x.matrix.fromArray(m.transform.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale),x.matrixWorldNeedsUpdate=!0,x.jointRadius=m.radius),x.visible=m!==null}const u=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],h=u.position.distanceTo(d.position),f=.02,p=.005;l.inputState.pinching&&h>f+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&h<=f-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Af)))}return o!==null&&(o.visible=i!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new yt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const wu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},wn={h:0,s:0,l:0},bi={h:0,s:0,l:0};function Ja(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}class Ke{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ft){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ut.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=ut.workingColorSpace){return this.r=e,this.g=t,this.b=n,ut.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=ut.workingColorSpace){if(e=pf(e,1),t=st(t,0,1),n=st(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Ja(a,r,e+1/3),this.g=Ja(a,r,e),this.b=Ja(a,r,e-1/3)}return ut.colorSpaceToWorking(this,i),this}setStyle(e,t=Ft){function n(r){r!==void 0&&parseFloat(r)<1&&$e("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:$e("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);$e("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ft){const n=wu[e.toLowerCase()];return n!==void 0?this.setHex(n,t):$e("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ti(e.r),this.g=ti(e.g),this.b=ti(e.b),this}copyLinearToSRGB(e){return this.r=ps(e.r),this.g=ps(e.g),this.b=ps(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ft){return ut.workingToColorSpace(Zt.copy(this),e),Math.round(st(Zt.r*255,0,255))*65536+Math.round(st(Zt.g*255,0,255))*256+Math.round(st(Zt.b*255,0,255))}getHexString(e=Ft){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ut.workingColorSpace){ut.workingToColorSpace(Zt.copy(this),t);const n=Zt.r,i=Zt.g,r=Zt.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let c,l;const u=(o+a)/2;if(o===a)c=0,l=0;else{const d=a-o;switch(l=u<=.5?d/(a+o):d/(2-a-o),a){case n:c=(i-r)/d+(i<r?6:0);break;case i:c=(r-n)/d+2;break;case r:c=(n-i)/d+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=ut.workingColorSpace){return ut.workingToColorSpace(Zt.copy(this),t),e.r=Zt.r,e.g=Zt.g,e.b=Zt.b,e}getStyle(e=Ft){ut.workingToColorSpace(Zt.copy(this),e);const t=Zt.r,n=Zt.g,i=Zt.b;return e!==Ft?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(wn),this.setHSL(wn.h+e,wn.s+t,wn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(wn),e.getHSL(bi),wn.s===0&&(wn.h=bi.h),bi.s===0&&(bi.h=wn.h);const n=Va(wn.h,bi.h,t),i=Va(wn.s,bi.s,t),r=Va(wn.l,bi.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Zt=new Ke;Ke.NAMES=wu;class Fl{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ke(e),this.near=t,this.far=n}clone(){return new Fl(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class vs extends Ht{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ii,this.environmentIntensity=1,this.environmentRotation=new ii,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}const En=new k,Wn=new k,Qa=new k,Xn=new k,Yi=new k,$i=new k,Lc=new k,eo=new k,to=new k,no=new k,io=new Pt,so=new Pt,ro=new Pt;class Kn{constructor(e=new k,t=new k,n=new k){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),En.subVectors(e,t),i.cross(En);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){En.subVectors(i,t),Wn.subVectors(n,t),Qa.subVectors(e,t);const a=En.dot(En),o=En.dot(Wn),c=En.dot(Qa),l=Wn.dot(Wn),u=Wn.dot(Qa),d=a*l-o*o;if(d===0)return r.set(0,0,0),null;const h=1/d,f=(l*c-o*u)*h,p=(a*u-o*c)*h;return r.set(1-f-p,p,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Xn)===null?!1:Xn.x>=0&&Xn.y>=0&&Xn.x+Xn.y<=1}static getInterpolation(e,t,n,i,r,a,o,c){return this.getBarycoord(e,t,n,i,Xn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Xn.x),c.addScaledVector(a,Xn.y),c.addScaledVector(o,Xn.z),c)}static getInterpolatedAttribute(e,t,n,i,r,a){return io.setScalar(0),so.setScalar(0),ro.setScalar(0),io.fromBufferAttribute(e,t),so.fromBufferAttribute(e,n),ro.fromBufferAttribute(e,i),a.setScalar(0),a.addScaledVector(io,r.x),a.addScaledVector(so,r.y),a.addScaledVector(ro,r.z),a}static isFrontFacing(e,t,n,i){return En.subVectors(n,t),Wn.subVectors(e,t),En.cross(Wn).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return En.subVectors(this.c,this.b),Wn.subVectors(this.a,this.b),En.cross(Wn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Kn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Kn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return Kn.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return Kn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Kn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,i=this.b,r=this.c;let a,o;Yi.subVectors(i,n),$i.subVectors(r,n),eo.subVectors(e,n);const c=Yi.dot(eo),l=$i.dot(eo);if(c<=0&&l<=0)return t.copy(n);to.subVectors(e,i);const u=Yi.dot(to),d=$i.dot(to);if(u>=0&&d<=u)return t.copy(i);const h=c*d-u*l;if(h<=0&&c>=0&&u<=0&&c-u>0)return a=c/(c-u),t.copy(n).addScaledVector(Yi,a);no.subVectors(e,r);const f=Yi.dot(no),p=$i.dot(no);if(p>=0&&f<=p)return t.copy(r);const g=f*l-c*p;if(g<=0&&l>=0&&p<=0)return o=l/(l-p),t.copy(n).addScaledVector($i,o);const m=u*p-f*d;if(m<=0&&d-u>=0&&f-p>=0)return Lc.subVectors(r,i),o=(d-u)/(d-u+(f-p)),t.copy(i).addScaledVector(Lc,o);const x=1/(m+g+h);return a=g*x,o=h*x,t.copy(n).addScaledVector(Yi,a).addScaledVector($i,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class si{constructor(e=new k(1/0,1/0,1/0),t=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Tn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Tn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Tn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Tn):Tn.fromBufferAttribute(r,a),Tn.applyMatrix4(e.matrixWorld),this.expandByPoint(Tn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),gr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),gr.copy(n.boundingBox)),gr.applyMatrix4(e.matrixWorld),this.union(gr)}const i=e.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Tn),Tn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Is),xr.subVectors(this.max,Is),Ki.subVectors(e.a,Is),Zi.subVectors(e.b,Is),Ji.subVectors(e.c,Is),!ao(Rf,Ki,Zi,Ji,xr)))return!1;li.subVectors(Zi,Ki),ci.subVectors(Ji,Zi),wi.subVectors(Ki,Ji);let t=[0,-li.z,li.y,0,-ci.z,ci.y,0,-wi.z,wi.y,li.z,0,-li.x,ci.z,0,-ci.x,wi.z,0,-wi.x,-li.y,li.x,0,-ci.y,ci.x,0,-wi.y,wi.x,0];return ao(t,Ki,Zi,Ji,xr)?(vr.crossVectors(li,ci),t=[vr.x,vr.y,vr.z],ao(t,Ki,Zi,Ji,xr)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Tn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Tn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(qn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const qn=[new k,new k,new k,new k,new k,new k,new k,new k],Tn=new k,gr=new si,Ki=new k,Zi=new k,Ji=new k,li=new k,ci=new k,wi=new k,Is=new k,xr=new k,vr=new k,Ei=new k,Rf=[1,0,0,0,1,0,0,0,1];function ao(s,e,t,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Ei.fromArray(s,r);const o=i.x*Math.abs(Ei.x)+i.y*Math.abs(Ei.y)+i.z*Math.abs(Ei.z),c=e.dot(Ei),l=t.dot(Ei),u=n.dot(Ei);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}const Ot=new k,_r=new re;let Cf=0;class hn extends Oi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Cf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=vu,this.updateRanges=[],this.gpuType=pn,this.version=0,this._normalizationScale=e!==void 0?Pa(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)_r.fromBufferAttribute(this,t),_r.applyMatrix3(e),this.setXY(t,_r.x,_r.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.applyMatrix3(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.applyMatrix4(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.applyNormalMatrix(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ot.fromBufferAttribute(this,t),Ot.transformDirection(e),this.setXYZ(t,Ot.x,Ot.y,Ot.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Mu(e,this.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):yu(e,this.array)}}class Eu extends hn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Tu extends hn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class rt extends hn{constructor(e,t,n){super(new Float32Array(e),t,n)}}const Pf=new si,Ds=new k,oo=new k;class Gi{constructor(e=new k,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Pf.setFromPoints(e).getCenter(n);let i=0;for(let r=0,a=e.length;r<a;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ds.subVectors(e,this.center);const t=Ds.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Ds,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(oo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ds.copy(e.center).add(oo)),this.expandByPoint(Ds.copy(e.center).sub(oo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let Nf=0;const gn=new _t,lo=new Ht,Qi=new k,dn=new si,Us=new si,In=new k,Mr=new k,yr=new k;class Tt extends Oi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Nf++}),this.uuid=vi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(hf(e)?Tu:Eu)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ze().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return gn.makeRotationFromQuaternion(e),this.applyMatrix4(gn),this}rotateX(e){return gn.makeRotationX(e),this.applyMatrix4(gn),this}rotateY(e){return gn.makeRotationY(e),this.applyMatrix4(gn),this}rotateZ(e){return gn.makeRotationZ(e),this.applyMatrix4(gn),this}translate(e,t,n){return gn.makeTranslation(e,t,n),this.applyMatrix4(gn),this}scale(e,t,n){return gn.makeScale(e,t,n),this.applyMatrix4(gn),this}lookAt(e){return lo.lookAt(e),lo.updateMatrix(),this.applyMatrix4(lo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qi).negate(),this.translate(Qi.x,Qi.y,Qi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let i=0,r=e.length;i<r;i++){const a=e[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new rt(n,3))}else{const n=Math.min(e.length,t.count);for(let i=0;i<n;i++){const r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&$e("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new si);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){mt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){const r=t[n];dn.setFromBufferAttribute(r),this.morphTargetsRelative?(Mr.addVectors(this.boundingBox.min,dn.min),yr.addVectors(this.boundingBox.max,dn.max),this.boundingBox.expandByPoint(Mr),this.boundingBox.expandByPoint(yr)):(this.boundingBox.expandByPoint(dn.min),this.boundingBox.expandByPoint(dn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&mt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Gi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){mt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(e){const n=this.boundingSphere.center;if(dn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];Us.setFromBufferAttribute(o),this.morphTargetsRelative?(Mr.addVectors(dn.min,Us.min),yr.addVectors(dn.max,Us.max),dn.expandByPoint(Mr),dn.expandByPoint(yr)):(dn.expandByPoint(Us.min),dn.expandByPoint(Us.max))}dn.getCenter(n);let i=0;for(let r=0,a=e.count;r<a;r++)In.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(In));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)In.fromBufferAttribute(o,l),c&&(Qi.fromBufferAttribute(e,l),In.add(Qi)),i=Math.max(i,n.distanceToSquared(In))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&mt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){mt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,i=t.normal,r=t.uv;let a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new hn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));const o=[],c=[],l=new Uint8Array(n.count);for(let L=0;L<n.count;L++)o[L]=new k,c[L]=new k;const u=new k,d=new k,h=new k,f=new re,p=new re,g=new re,m=new k,x=new k;function _(L,C,D){l[L]=l[C]=l[D]=1,u.fromBufferAttribute(n,L),d.fromBufferAttribute(n,C),h.fromBufferAttribute(n,D),f.fromBufferAttribute(r,L),p.fromBufferAttribute(r,C),g.fromBufferAttribute(r,D),d.sub(u),h.sub(u),p.sub(f),g.sub(f);const O=1/(p.x*g.y-g.x*p.y);isFinite(O)&&(m.copy(d).multiplyScalar(g.y).addScaledVector(h,-p.y).multiplyScalar(O),x.copy(h).multiplyScalar(p.x).addScaledVector(d,-g.x).multiplyScalar(O),o[L].add(m),o[C].add(m),o[D].add(m),c[L].add(x),c[C].add(x),c[D].add(x))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let L=0,C=y.length;L<C;++L){const D=y[L],O=D.start,I=D.count;for(let U=O,P=Math.min(e.count,O+I);U<P;U+=3)_(e.getX(U+0),e.getX(U+1),e.getX(U+2))}const M=new k,E=new k,w=new k,v=new k;function S(L){w.fromBufferAttribute(i,L),v.copy(w);const C=o[L];M.copy(C),M.sub(w.multiplyScalar(w.dot(C))).normalize(),M.lengthSq()===0&&(Math.abs(v.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(v,M).normalize()),E.crossVectors(v,C);const O=E.dot(c[L])<0?-1:1;a.setXYZW(L,M.x,M.y,M.z,O)}for(let L=0,C=n.count;L<C;++L)l[L]&&S(L);this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new hn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let h=0,f=n.count;h<f;h++)n.setXYZ(h,0,0,0);const i=new k,r=new k,a=new k,o=new k,c=new k,l=new k,u=new k,d=new k;if(e)for(let h=0,f=e.count;h<f;h+=3){const p=e.getX(h+0),g=e.getX(h+1),m=e.getX(h+2);i.fromBufferAttribute(t,p),r.fromBufferAttribute(t,g),a.fromBufferAttribute(t,m),u.subVectors(a,r),d.subVectors(i,r),u.cross(d),o.fromBufferAttribute(n,p),c.fromBufferAttribute(n,g),l.fromBufferAttribute(n,m),o.add(u),c.add(u),l.add(u),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(g,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let h=0,f=t.count;h<f;h+=3)i.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),a.fromBufferAttribute(t,h+2),u.subVectors(a,r),d.subVectors(i,r),u.cross(d),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)In.fromBufferAttribute(e,t),In.normalize(),e.setXYZ(t,In.x,In.y,In.z)}toNonIndexed(){function e(o,c){const l=o.array,u=o.itemSize,d=o.normalized,h=new l.constructor(c.length*u);let f=0,p=0;for(let g=0,m=c.length;g<m;g++){o.isInterleavedBufferAttribute?f=c[g]*o.data.stride+o.offset:f=c[g]*u;for(let x=0;x<u;x++)h[p++]=l[f++]}return new hn(h,u,d)}if(this.index===null)return $e("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Tt,n=this.index.array,i=this.attributes;for(const o in i){const c=i[o],l=e(c,n);t.setAttribute(o,l)}const r=this.morphAttributes;for(const o in r){const c=[],l=r[o];for(let u=0,d=l.length;u<d;u++){const h=l[u],f=e(h,n);c.push(f)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const l=n[c];e.data.attributes[c]=l.toJSON(e.data)}const i={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],u=[];for(let d=0,h=l.length;d<h;d++){const f=l[d];u.push(f.toJSON(e.data))}u.length>0&&(i[c]=u,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const i=e.attributes;for(const l in i){const u=i[l];this.setAttribute(l,u.clone(t))}const r=e.morphAttributes;for(const l in r){const u=[],d=r[l];for(let h=0,f=d.length;h<f;h++)u.push(d[h].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let l=0,u=a.length;l<u;l++){const d=a[l];this.addGroup(d.start,d.count,d.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Lf{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=vu,this.updateRanges=[],this.version=0,this.uuid=vi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=Ic(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);const n=new this.array.constructor(e.arrayBuffers[t]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});const t=Ic(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));const n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}}function Ic(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=vi()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}const nn=new k;class Sa{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i,this._normalizationScale=e!==void 0?Pa(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)nn.fromBufferAttribute(this,t),nn.applyMatrix4(e),this.setXYZ(t,nn.x,nn.y,nn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)nn.fromBufferAttribute(this,t),nn.applyNormalMatrix(e),this.setXYZ(t,nn.x,nn.y,nn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)nn.fromBufferAttribute(this,t),nn.transformDirection(e),this.setXYZ(t,nn.x,nn.y,nn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){ya("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new hn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Sa(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){ya("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){const t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Mu(e,this.data.array)}_normalize(e){const t=this._normalizationScale;return t!==void 0?Math.round(e*t):yu(e,this.data.array)}}const co=new k,If=new k,Df=new Ze;class fi{constructor(e=new k(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=co.subVectors(n,t).cross(If.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){const i=e.delta(co),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(i,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Df.getNormalMatrix(e),i=this.coplanarPoint(co).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}let Uf=0;class ri extends Oi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Uf++}),this.uuid=vi(),this.name="",this.type="Material",this.blending=Ni,this.side=Di,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=au,this.blendDst=ou,this.blendEquation=us,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ke(0,0,0),this.blendAlpha=0,this.depthFunc=Qs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=sf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ga,this.stencilZFail=Ga,this.stencilZPass=Ga,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){$e(`Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){$e(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const c=r[o];delete c.metadata,a.push(c)}return a}if(t){const r=i(e.textures),a=i(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ke().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new fi().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new re().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new re().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class zl extends ri{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ke(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let es;const Fs=new k,ts=new k,ns=new k,is=new re,zs=new re,Au=new _t,Sr=new k,ks=new k,br=new k,Dc=new re,ho=new re,Uc=new re;class Ru extends Ht{constructor(e=new zl){if(super(),this.isSprite=!0,this.type="Sprite",es===void 0){es=new Tt;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Lf(t,5);es.setIndex([0,1,2,0,2,3]),es.setAttribute("position",new Sa(n,3,0,!1)),es.setAttribute("uv",new Sa(n,2,3,!1))}this.geometry=es,this.material=e,this.center=new re(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&mt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ts.setFromMatrixScale(this.matrixWorld),Au.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ns.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ts.multiplyScalar(-ns.z);const n=this.material.rotation;let i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));const a=this.center;wr(Sr.set(-.5,-.5,0),ns,a,ts,i,r),wr(ks.set(.5,-.5,0),ns,a,ts,i,r),wr(br.set(.5,.5,0),ns,a,ts,i,r),Dc.set(0,0),ho.set(1,0),Uc.set(1,1);let o=e.ray.intersectTriangle(Sr,ks,br,!1,Fs);if(o===null&&(wr(ks.set(-.5,.5,0),ns,a,ts,i,r),ho.set(0,1),o=e.ray.intersectTriangle(Sr,br,ks,!1,Fs),o===null))return;const c=e.ray.origin.distanceTo(Fs);c<e.near||c>e.far||t.push({distance:c,point:Fs.clone(),uv:Kn.getInterpolation(Fs,Sr,ks,br,Dc,ho,Uc,new re),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){const t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}}function wr(s,e,t,n,i,r){is.subVectors(s,t).addScalar(.5).multiply(n),i!==void 0?(zs.x=r*is.x-i*is.y,zs.y=i*is.x+r*is.y):zs.copy(is),s.copy(e),s.x+=zs.x,s.y+=zs.y,s.applyMatrix4(Au)}const jn=new k,uo=new k,Er=new k,Tr=new k;class kl{constructor(e=new k,t=new k(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,jn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=jn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(jn.copy(this.origin).addScaledVector(this.direction,t),jn.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){uo.copy(e).add(t).multiplyScalar(.5),Er.copy(t).sub(e).normalize(),Tr.copy(this.origin).sub(uo);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Er),o=Tr.dot(this.direction),c=-Tr.dot(Er),l=Tr.lengthSq(),u=Math.abs(1-a*a);let d,h,f,p;if(u>0)if(d=a*c-o,h=a*o-c,p=r*u,d>=0)if(h>=-p)if(h<=p){const g=1/u;d*=g,h*=g,f=d*(d+a*h+2*o)+h*(a*d+h+2*c)+l}else h=r,d=Math.max(0,-(a*h+o)),f=-d*d+h*(h+2*c)+l;else h=-r,d=Math.max(0,-(a*h+o)),f=-d*d+h*(h+2*c)+l;else h<=-p?(d=Math.max(0,-(-a*r+o)),h=d>0?-r:Math.min(Math.max(-r,-c),r),f=-d*d+h*(h+2*c)+l):h<=p?(d=0,h=Math.min(Math.max(-r,-c),r),f=h*(h+2*c)+l):(d=Math.max(0,-(a*r+o)),h=d>0?r:Math.min(Math.max(-r,-c),r),f=-d*d+h*(h+2*c)+l);else h=a>0?-r:r,d=Math.max(0,-(a*h+o)),f=-d*d+h*(h+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(uo).addScaledVector(Er,h),f}intersectSphere(e,t){if(e.radius<0)return null;jn.subVectors(e.center,this.origin);const n=jn.dot(this.direction),i=jn.dot(jn)-n*n,r=e.radius*e.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,a,o,c;const l=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return l>=0?(n=(e.min.x-h.x)*l,i=(e.max.x-h.x)*l):(n=(e.max.x-h.x)*l,i=(e.min.x-h.x)*l),u>=0?(r=(e.min.y-h.y)*u,a=(e.max.y-h.y)*u):(r=(e.max.y-h.y)*u,a=(e.min.y-h.y)*u),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),d>=0?(o=(e.min.z-h.z)*d,c=(e.max.z-h.z)*d):(o=(e.max.z-h.z)*d,c=(e.min.z-h.z)*d),n>c||o>i)||((o>n||n!==n)&&(n=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,jn)!==null}intersectTriangle(e,t,n,i,r){const a=this.origin,o=this.direction,c=o.x,l=o.y,u=o.z,d=e.x-a.x,h=e.y-a.y,f=e.z-a.z,p=t.x-a.x,g=t.y-a.y,m=t.z-a.z,x=n.x-a.x,_=n.y-a.y,y=n.z-a.z,M=Math.abs(c),E=Math.abs(l),w=Math.abs(u);let v,S,L,C,D,O,I,U,P,B,G,q;if(M>=E&&M>=w?(L=c,O=d,P=p,q=x,c>=0?(v=l,S=u,C=h,D=f,I=g,U=m,B=_,G=y):(v=u,S=l,C=f,D=h,I=m,U=g,B=y,G=_)):E>=w?(L=l,O=h,P=g,q=_,l>=0?(v=u,S=c,C=f,D=d,I=m,U=p,B=y,G=x):(v=c,S=u,C=d,D=f,I=p,U=m,B=x,G=y)):(L=u,O=f,P=m,q=y,u>=0?(v=c,S=l,C=d,D=h,I=p,U=g,B=x,G=_):(v=l,S=c,C=h,D=d,I=g,U=p,B=_,G=x)),L===0)return null;const X=v/L,ie=S/L,ue=1/L,W=C-X*O,he=D-ie*O,K=I-X*P,be=U-ie*P,Ne=B-X*q,Ge=G-ie*q,Ee=Ne*be-Ge*K,He=W*Ge-he*Ne,At=K*he-be*W;if(i){if(Ee<0||He<0||At<0)return null}else if((Ee<0||He<0||At<0)&&(Ee>0||He>0||At>0))return null;const Ve=Ee+He+At;if(Ve===0)return null;const it=ue*(Ee*O+He*P+At*q);return(Ve>0?it<0:it>0)?null:this.at(it/Ve,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Li extends ri{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ke(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ii,this.combine=Sl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Fc=new _t,Ti=new kl,Ar=new Gi,zc=new k,Rr=new k,Cr=new k,Pr=new k,kc=new k,Oc=new k,Bc=new k,Nr=new re,Lr=new re,Ir=new re,fo=new Pt,Dr=new Pt,Gc=new k,Ur=new k;class Se extends Ht{constructor(e=new Tt,t=new Li){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){const i=this.geometry,r=i.attributes[e],a=i.morphAttributes[e],o=i.morphTargetsRelative;n.fromBufferAttribute(r,t);const c=this.morphTargetInfluences;if(a&&c){Dr.setScalar(0);for(let l=0,u=a.length;l<u;l++){const d=c[l];d!==0&&(fo.fromBufferAttribute(a[l],t),o?Dr.addScaledVector(fo,d):Dr.addScaledVector(fo.sub(n),d))}n.add(Dr)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ar.copy(n.boundingSphere),Ar.applyMatrix4(r),Ti.copy(e.ray).recast(e.near),!(Ar.containsPoint(Ti.origin)===!1&&(Ti.intersectSphere(Ar,zc)===null||Ti.origin.distanceToSquared(zc)>(e.far-e.near)**2))&&(Fc.copy(r).invert(),Ti.copy(e.ray).applyMatrix4(Fc),!(n.boundingBox!==null&&Ti.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ti)))}_computeIntersections(e,t,n){let i;const r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,d=r.attributes.normal,h=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,g=h.length;p<g;p++){const m=h[p],x=a[m.materialIndex],_=Math.max(m.start,f.start),y=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let M=_,E=y;M<E;M+=3){const w=o.getX(M),v=o.getX(M+1),S=o.getX(M+2);i=Fr(this,x,e,n,l,u,d,w,v,S),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const p=Math.max(0,f.start),g=Math.min(o.count,f.start+f.count);for(let m=p,x=g;m<x;m+=3){const _=o.getX(m),y=o.getX(m+1),M=o.getX(m+2);i=Fr(this,a,e,n,l,u,d,_,y,M),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(a))for(let p=0,g=h.length;p<g;p++){const m=h[p],x=a[m.materialIndex],_=Math.max(m.start,f.start),y=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let M=_,E=y;M<E;M+=3){const w=M,v=M+1,S=M+2;i=Fr(this,x,e,n,l,u,d,w,v,S),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const p=Math.max(0,f.start),g=Math.min(c.count,f.start+f.count);for(let m=p,x=g;m<x;m+=3){const _=m,y=m+1,M=m+2;i=Fr(this,a,e,n,l,u,d,_,y,M),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}}function Ff(s,e,t,n,i,r,a,o){let c;if(e.side===jt?c=n.intersectTriangle(a,r,i,!0,o):c=n.intersectTriangle(i,r,a,e.side===Di,o),c===null)return null;Ur.copy(o),Ur.applyMatrix4(s.matrixWorld);const l=t.ray.origin.distanceTo(Ur);return l<t.near||l>t.far?null:{distance:l,point:Ur.clone(),object:s}}function Fr(s,e,t,n,i,r,a,o,c,l){s.getVertexAttribute("position",o,Rr),s.getVertexAttribute("position",c,Cr),s.getVertexAttribute("position",l,Pr);const u=Ff(s,e,t,n,Rr,Cr,Pr,Gc);if(u){const d=new k;Kn.getBarycoord(Gc,Rr,Cr,Pr,d),i&&(s.getVertexAttribute("uv",o,Nr),s.getVertexAttribute("uv",c,Lr),s.getVertexAttribute("uv",l,Ir),u.uv=new re().addScaledVector(Nr,d.x).addScaledVector(Lr,d.y).addScaledVector(Ir,d.z)),r&&(s.getVertexAttribute("uv1",o,Nr),s.getVertexAttribute("uv1",c,Lr),s.getVertexAttribute("uv1",l,Ir),u.uv1=new re().addScaledVector(Nr,d.x).addScaledVector(Lr,d.y).addScaledVector(Ir,d.z)),a&&(s.getVertexAttribute("normal",o,kc),s.getVertexAttribute("normal",c,Oc),s.getVertexAttribute("normal",l,Bc),u.normal=new k().addScaledVector(kc,d.x).addScaledVector(Oc,d.y).addScaledVector(Bc,d.z),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const h={a:o,b:c,c:l,normal:new k,materialIndex:0};Kn.getNormal(Rr,Cr,Pr,h.normal),u.face=h,u.barycoord=d}return u}class Ol extends Qt{constructor(e=null,t=1,n=1,i,r,a,o,c,l=Dt,u=Dt,d,h){super(null,a,o,c,l,u,i,r,d,h),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Hc extends hn{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const ss=new _t,Vc=new _t,zr=[],Wc=new si,zf=new _t,Os=new Se,Bs=new Gi;class kf extends Se{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Hc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,zf)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new si),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ss),Wc.copy(e.boundingBox).applyMatrix4(ss),this.boundingBox.union(Wc)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Gi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ss),Bs.copy(e.boundingSphere).applyMatrix4(ss),this.boundingSphere.union(Bs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(e,t){const n=this.matrixWorld,i=this.count;if(Os.geometry=this.geometry,Os.material=this.material,Os.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Bs.copy(this.boundingSphere),Bs.applyMatrix4(n),e.ray.intersectsSphere(Bs)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,ss),Vc.multiplyMatrices(n,ss),Os.matrixWorld=Vc,Os.raycast(e,zr);for(let a=0,o=zr.length;a<o;a++){const c=zr[a];c.instanceId=r,c.object=this,t.push(c)}zr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Hc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){const n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ol(new Float32Array(i*this.count),i,this.count,Ca,pn));const r=this.morphTexture.source.data.data;let a=0;for(let l=0;l<n.length;l++)a+=n[l];const o=this.geometry.morphTargetsRelative?1:1-a,c=i*e;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}}const Ai=new Gi,Of=new re(.5,.5),kr=new k;class ir{constructor(e=new fi,t=new fi,n=new fi,i=new fi,r=new fi,a=new fi){this.planes=[e,t,n,i,r,a]}set(e,t,n,i,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Nn,n=!1){const i=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],u=r[4],d=r[5],h=r[6],f=r[7],p=r[8],g=r[9],m=r[10],x=r[11],_=r[12],y=r[13],M=r[14],E=r[15];if(i[0].setComponents(l-a,f-u,x-p,E-_).normalize(),i[1].setComponents(l+a,f+u,x+p,E+_).normalize(),i[2].setComponents(l+o,f+d,x+g,E+y).normalize(),i[3].setComponents(l-o,f-d,x-g,E-y).normalize(),n)i[4].setComponents(c,h,m,M).normalize(),i[5].setComponents(l-c,f-h,x-m,E-M).normalize();else if(i[4].setComponents(l-c,f-h,x-m,E-M).normalize(),t===Nn)i[5].setComponents(l+c,f+h,x+m,E+M).normalize();else if(t===nr)i[5].setComponents(c,h,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ai.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ai.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ai)}intersectsSprite(e){Ai.center.set(0,0,0);const t=Of.distanceTo(e.center);return Ai.radius=.7071067811865476+t,Ai.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ai)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(kr.x=i.normal.x>0?e.max.x:e.min.x,kr.y=i.normal.y>0?e.max.y:e.min.y,kr.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(kr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const Xc=new _t;class Bl{constructor(){this.coordinateSystem=Nn,this._frustums=[],this._count=0}setFromArrayCamera(e){const t=e.cameras,n=this._frustums;for(let i=0;i<t.length;i++){const r=t[i];Xc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new ir),n[i].setFromProjectionMatrix(Xc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){const t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;const t=this._frustums,n=e._frustums;for(let i=0;i<e._count;i++)t[i]===void 0&&(t[i]=new ir),t[i].copy(n[i]);return this._count=e._count,this}clone(){return new Bl().copy(this)}}class Cu extends ri{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ke(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const ba=new k,wa=new k,qc=new _t,Gs=new kl,Or=new Gi,po=new k,jc=new k;class Bf extends Ht{constructor(e=new Tt,t=new Cu){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)ba.fromBufferAttribute(t,i-1),wa.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=ba.distanceTo(wa);e.setAttribute("lineDistance",new rt(n,1))}else $e("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Or.copy(n.boundingSphere),Or.applyMatrix4(i),Or.radius+=r,e.ray.intersectsSphere(Or)===!1)return;qc.copy(i).invert(),Gs.copy(e.ray).applyMatrix4(qc);const o=r/i.getMaxScaleOnAxis(),c=o*o,l=this.isLineSegments?2:1,u=n.index,h=n.attributes.position;if(u!==null){const f=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let g=f,m=p-1;g<m;g+=l){const x=u.getX(g),_=u.getX(g+1),y=Br(this,e,Gs,c,x,_,g);y&&t.push(y)}if(this.isLineLoop){const g=u.getX(p-1),m=u.getX(f),x=Br(this,e,Gs,c,g,m,p-1);x&&t.push(x)}}else{const f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let g=f,m=p-1;g<m;g+=l){const x=Br(this,e,Gs,c,g,g+1,g);x&&t.push(x)}if(this.isLineLoop){const g=Br(this,e,Gs,c,p-1,f,p-1);g&&t.push(g)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Br(s,e,t,n,i,r,a){const o=s.geometry.attributes.position;if(ba.fromBufferAttribute(o,i),wa.fromBufferAttribute(o,r),t.distanceSqToSegment(ba,wa,po,jc)>n)return;po.applyMatrix4(s.matrixWorld);const l=e.ray.origin.distanceTo(po);if(!(l<e.near||l>e.far))return{distance:l,point:jc.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}class Gl extends ri{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ke(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const Yc=new _t,fl=new kl,Gr=new Gi,Hr=new k;class Xs extends Ht{constructor(e=new Tt,t=new Gl){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){const n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Gr.copy(n.boundingSphere),Gr.applyMatrix4(i),Gr.radius+=r,e.ray.intersectsSphere(Gr)===!1)return;Yc.copy(i).invert(),fl.copy(e.ray).applyMatrix4(Yc);const o=r/i.getMaxScaleOnAxis(),c=o*o,l=n.index,d=n.attributes.position;if(l!==null){const h=Math.max(0,a.start),f=Math.min(l.count,a.start+a.count);for(let p=h,g=f;p<g;p++){const m=l.getX(p);Hr.fromBufferAttribute(d,m),$c(Hr,m,c,i,e,t,this)}}else{const h=Math.max(0,a.start),f=Math.min(d.count,a.start+a.count);for(let p=h,g=f;p<g;p++)Hr.fromBufferAttribute(d,p),$c(Hr,p,c,i,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function $c(s,e,t,n,i,r,a){const o=fl.distanceSqToPoint(s);if(o<t){const c=new k;fl.closestPointToPoint(s,c),c.applyMatrix4(n);const l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}class Pu extends Qt{constructor(e=[],t=xi,n,i,r,a,o,c,l,u){super(e,t,n,i,r,a,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Hi extends Qt{constructor(e,t,n,i,r,a,o,c,l){super(e,t,n,i,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class _s extends Qt{constructor(e,t,n=Bn,i,r,a,o=Dt,c=Dt,l,u=ni,d=1){if(u!==ni&&u!==Yn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const h={width:e,height:t,depth:d};super(h,i,r,a,o,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ul(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class Nu extends _s{constructor(e,t=Bn,n=xi,i,r,a=Dt,o=Dt,c,l=ni){const u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,i,r,a,o,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Lu extends Qt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class _i extends Tt{constructor(e=1,t=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const c=[],l=[],u=[],d=[];let h=0,f=0;p("z","y","x",-1,-1,n,t,e,a,r,0),p("z","y","x",1,-1,n,t,-e,a,r,1),p("x","z","y",1,1,e,n,t,i,a,2),p("x","z","y",1,-1,e,n,-t,i,a,3),p("x","y","z",1,-1,e,t,n,i,r,4),p("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(c),this.setAttribute("position",new rt(l,3)),this.setAttribute("normal",new rt(u,3)),this.setAttribute("uv",new rt(d,2));function p(g,m,x,_,y,M,E,w,v,S,L){const C=M/v,D=E/S,O=M/2,I=E/2,U=w/2,P=v+1,B=S+1;let G=0,q=0;const X=new k;for(let ie=0;ie<B;ie++){const ue=ie*D-I;for(let W=0;W<P;W++){const he=W*C-O;X[g]=he*_,X[m]=ue*y,X[x]=U,l.push(X.x,X.y,X.z),X[g]=0,X[m]=0,X[x]=w>0?1:-1,u.push(X.x,X.y,X.z),d.push(W/v),d.push(1-ie/S),G+=1}}for(let ie=0;ie<S;ie++)for(let ue=0;ue<v;ue++){const W=h+ue+P*ie,he=h+ue+P*(ie+1),K=h+(ue+1)+P*(ie+1),be=h+(ue+1)+P*ie;c.push(W,he,be),c.push(he,K,be),q+=6}o.addGroup(f,q,L),f+=q,h+=G}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new _i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class sr extends Tt{constructor(e=1,t=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:i,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));const a=[],o=[],c=[],l=[],u=t/2,d=Math.PI/2*e,h=t,f=2*d+h,p=n*2+r,g=i+1,m=new k,x=new k;for(let _=0;_<=p;_++){let y=0,M=0,E=0,w=0;if(_<=n){const L=_/n,C=L*Math.PI/2;M=-u-e*Math.cos(C),E=e*Math.sin(C),w=-e*Math.cos(C),y=L*d}else if(_<=n+r){const L=(_-n)/r;M=-u+L*t,E=e,w=0,y=d+L*h}else{const L=(_-n-r)/n,C=L*Math.PI/2;M=u+e*Math.sin(C),E=e*Math.cos(C),w=e*Math.sin(C),y=d+h+L*d}const v=Math.max(0,Math.min(1,y/f));let S=0;_===0?S=-.5/i:_===p&&(S=.5/i);for(let L=0;L<=i;L++){const C=L/i,D=C*Math.PI*2,O=Math.sin(D),I=Math.cos(D);x.x=-E*I,x.y=M,x.z=E*O,o.push(x.x,x.y,x.z),m.set(-E*I,w,E*O),m.normalize(),c.push(m.x,m.y,m.z),l.push(C+S,v)}if(_>0){const L=(_-1)*g;for(let C=0;C<i;C++){const D=L+C,O=L+C+1,I=_*g+C,U=_*g+C+1;a.push(D,O,I),a.push(O,U,I)}}}this.setIndex(a),this.setAttribute("position",new rt(o,3)),this.setAttribute("normal",new rt(c,3)),this.setAttribute("uv",new rt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new sr(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}}class Hl extends Tt{constructor(e=1,t=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);const r=[],a=[],o=[],c=[],l=new k,u=new re;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let d=0,h=3;d<=t;d++,h+=3){const f=n+d/t*i;l.x=e*Math.cos(f),l.y=e*Math.sin(f),a.push(l.x,l.y,l.z),o.push(0,0,1),u.x=(a[h]/e+1)/2,u.y=(a[h+1]/e+1)/2,c.push(u.x,u.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new rt(a,3)),this.setAttribute("normal",new rt(o,3)),this.setAttribute("uv",new rt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Hl(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class Ut extends Tt{constructor(e=1,t=1,n=1,i=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};const l=this;i=Math.floor(i),r=Math.floor(r);const u=[],d=[],h=[],f=[];let p=0;const g=[],m=n/2;let x=0;_(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(u),this.setAttribute("position",new rt(d,3)),this.setAttribute("normal",new rt(h,3)),this.setAttribute("uv",new rt(f,2));function _(){const M=new k,E=new k;let w=0;const v=(t-e)/n;for(let S=0;S<=r;S++){const L=[],C=S/r,D=C*(t-e)+e;for(let O=0;O<=i;O++){const I=O/i,U=I*c+o,P=Math.sin(U),B=Math.cos(U);E.x=D*P,E.y=-C*n+m,E.z=D*B,d.push(E.x,E.y,E.z),M.set(P,v,B).normalize(),h.push(M.x,M.y,M.z),f.push(I,1-C),L.push(p++)}g.push(L)}for(let S=0;S<i;S++)for(let L=0;L<r;L++){const C=g[L][S],D=g[L+1][S],O=g[L+1][S+1],I=g[L][S+1];(e>0||L!==0)&&(u.push(C,D,I),w+=3),(t>0||L!==r-1)&&(u.push(D,O,I),w+=3)}l.addGroup(x,w,0),x+=w}function y(M){const E=p,w=new re,v=new k;let S=0;const L=M===!0?e:t,C=M===!0?1:-1;for(let O=1;O<=i;O++)d.push(0,m*C,0),h.push(0,C,0),f.push(.5,.5),p++;const D=p;for(let O=0;O<=i;O++){const U=O/i*c+o,P=Math.cos(U),B=Math.sin(U);v.x=L*B,v.y=m*C,v.z=L*P,d.push(v.x,v.y,v.z),h.push(0,C,0),w.x=P*.5+.5,w.y=B*.5*C+.5,f.push(w.x,w.y),p++}for(let O=0;O<i;O++){const I=E+O,U=D+O;M===!0?u.push(U,U+1,I):u.push(U+1,U,I),S+=3}l.addGroup(x,S,M===!0?1:2),x+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ut(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Na extends Ut{constructor(e=1,t=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new Na(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Hn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){$e("Curve: .getPoint() not implemented.")}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,i=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(i),t.push(r),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const n=this.getLengths();let i=0;const r=n.length;let a;t?a=t:a=e*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(i=Math.floor(o+(c-o)/2),l=n[i]-a,l<0)o=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===a)return i/(r-1);const u=n[i],h=n[i+1]-u,f=(a-u)/h;return(i+f)/(r-1)}getTangent(e,t){let i=e-1e-4,r=e+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),c=t||(a.isVector2?new re:new k);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){const n=new k,i=[],r=[],a=[],o=new k,c=new _t;for(let f=0;f<=e;f++){const p=f/e;i[f]=this.getTangentAt(p,new k)}r[0]=new k,a[0]=new k;let l=Number.MAX_VALUE;const u=Math.abs(i[0].x),d=Math.abs(i[0].y),h=Math.abs(i[0].z);u<=l&&(l=u,n.set(1,0,0)),d<=l&&(l=d,n.set(0,1,0)),h<=l&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(st(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(o,p))}a[f].crossVectors(i[f],r[f])}if(t===!0){let f=Math.acos(st(r[0].dot(r[e]),-1,1));f/=e,i[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let p=1;p<=e;p++)r[p].applyMatrix4(c.makeRotationAxis(i[p],f*p)),a[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}}class Vl extends Hn{constructor(e=0,t=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(e,t=new re){const n=t,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+e*r;let c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const u=Math.cos(this.aRotation),d=Math.sin(this.aRotation),h=c-this.aX,f=l-this.aY;c=h*u-f*d+this.aX,l=h*d+f*u+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class Gf extends Vl{constructor(e,t,n,i,r,a){super(e,t,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Wl(){let s=0,e=0,t=0,n=0;function i(r,a,o,c){s=r,e=o,t=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){i(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,u,d){let h=(a-r)/l-(o-r)/(l+u)+(o-a)/u,f=(o-a)/u-(c-a)/(u+d)+(c-o)/d;h*=u,f*=u,i(a,o,h,f)},calc:function(r){const a=r*r,o=a*r;return s+e*r+t*a+n*o}}}const Kc=new k,Zc=new k,mo=new Wl,go=new Wl,xo=new Wl;class Hf extends Hn{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new k){const n=t,i=this.points,r=i.length,a=(r-(this.closed?0:1))*e;let o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,u;this.closed||o>0?l=i[(o-1)%r]:(Zc.subVectors(i[0],i[1]).add(i[0]),l=Zc);const d=i[o%r],h=i[(o+1)%r];if(this.closed||o+2<r?u=i[(o+2)%r]:(Kc.subVectors(i[r-1],i[r-2]).add(i[r-1]),u=Kc),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(l.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f),m=Math.pow(h.distanceToSquared(u),f);g<1e-4&&(g=1),p<1e-4&&(p=g),m<1e-4&&(m=g),mo.initNonuniformCatmullRom(l.x,d.x,h.x,u.x,p,g,m),go.initNonuniformCatmullRom(l.y,d.y,h.y,u.y,p,g,m),xo.initNonuniformCatmullRom(l.z,d.z,h.z,u.z,p,g,m)}else this.curveType==="catmullrom"&&(mo.initCatmullRom(l.x,d.x,h.x,u.x,this.tension),go.initCatmullRom(l.y,d.y,h.y,u.y,this.tension),xo.initCatmullRom(l.z,d.z,h.z,u.z,this.tension));return n.set(mo.calc(c),go.calc(c),xo.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(new k().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Jc(s,e,t,n,i){const r=(n-e)*.5,a=(i-t)*.5,o=s*s,c=s*o;return(2*t-2*n+r+a)*c+(-3*t+3*n-2*r-a)*o+r*s+t}function Vf(s,e){const t=1-s;return t*t*e}function Wf(s,e){return 2*(1-s)*s*e}function Xf(s,e){return s*s*e}function Ks(s,e,t,n){return Vf(s,e)+Wf(s,t)+Xf(s,n)}function qf(s,e){const t=1-s;return t*t*t*e}function jf(s,e){const t=1-s;return 3*t*t*s*e}function Yf(s,e){return 3*(1-s)*s*s*e}function $f(s,e){return s*s*s*e}function Zs(s,e,t,n,i){return qf(s,e)+jf(s,t)+Yf(s,n)+$f(s,i)}class Iu extends Hn{constructor(e=new re,t=new re,n=new re,i=new re){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new re){const n=t,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Zs(e,i.x,r.x,a.x,o.x),Zs(e,i.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Kf extends Hn{constructor(e=new k,t=new k,n=new k,i=new k){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new k){const n=t,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Zs(e,i.x,r.x,a.x,o.x),Zs(e,i.y,r.y,a.y,o.y),Zs(e,i.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Du extends Hn{constructor(e=new re,t=new re){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new re){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new re){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Zf extends Hn{constructor(e=new k,t=new k){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new k){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new k){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Uu extends Hn{constructor(e=new re,t=new re,n=new re){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new re){const n=t,i=this.v0,r=this.v1,a=this.v2;return n.set(Ks(e,i.x,r.x,a.x),Ks(e,i.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Jf extends Hn{constructor(e=new k,t=new k,n=new k){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new k){const n=t,i=this.v0,r=this.v1,a=this.v2;return n.set(Ks(e,i.x,r.x,a.x),Ks(e,i.y,r.y,a.y),Ks(e,i.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Xl extends Hn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new re){const n=t,i=this.points,r=(i.length-1)*e,a=Math.floor(r),o=r-a,c=i[a===0?a:a-1],l=i[a],u=i[a>i.length-2?i.length-1:a+1],d=i[a>i.length-3?i.length-1:a+2];return n.set(Jc(o,c.x,l.x,u.x,d.x),Jc(o,c.y,l.y,u.y,d.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(i.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(new re().fromArray(i))}return this}}var pl=Object.freeze({__proto__:null,ArcCurve:Gf,CatmullRomCurve3:Hf,CubicBezierCurve:Iu,CubicBezierCurve3:Kf,EllipseCurve:Vl,LineCurve:Du,LineCurve3:Zf,QuadraticBezierCurve:Uu,QuadraticBezierCurve3:Jf,SplineCurve:Xl});class Qf extends Hn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new pl[n](t,e))}return this}getPoint(e,t){const n=e*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,t)}r++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,c=a.getPoints(o);for(let l=0;l<c.length;l++){const u=c[l];n&&n.equals(u)||(t.push(u),n=u)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){const i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const i=e.curves[t];this.curves.push(new pl[i.type]().fromJSON(i))}return this.cacheLengths=null,this}}class Qc extends Qf{constructor(e){super(),this.type="Path",this.currentPoint=new re,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const n=new Du(this.currentPoint.clone(),new re(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){const r=new Uu(this.currentPoint.clone(),new re(e,t),new re(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,r,a){const o=new Iu(this.currentPoint.clone(),new re(e,t),new re(n,i),new re(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),n=new Xl(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,r,a){const o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+o,t+c,n,i,r,a),this}absarc(e,t,n,i,r,a){return this.absellipse(e,t,n,n,i,r,a),this}ellipse(e,t,n,i,r,a,o,c){const l=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(e+l,t+u,n,i,r,a,o,c),this}absellipse(e,t,n,i,r,a,o,c){const l=new Vl(e,t,n,i,r,a,o,c);if(this.curves.length>0){const d=l.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(l);const u=l.getPoint(1);return this.currentPoint.copy(u),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class ql extends Qc{constructor(e){super(e),this.uuid=vi(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){const i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const i=e.holes[t];this.holes.push(new Qc().fromJSON(i))}return this}}function ep(s,e,t=2){const n=e&&e.length,i=n?e[0]*t:s.length;let r=Fu(s,0,i,t,!0);const a=[];if(!r||r.next===r.prev)return a;let o,c,l;if(n&&(r=rp(s,e,r,t)),s.length>80*t){o=s[0],c=s[1];let u=o,d=c;for(let h=t;h<i;h+=t){const f=s[h],p=s[h+1];f<o&&(o=f),p<c&&(c=p),f>u&&(u=f),p>d&&(d=p)}l=Math.max(u-o,d-c),l=l!==0?32767/l:0}return rr(r,a,t,o,c,l,0),a}function Fu(s,e,t,n,i){let r;if(i===gp(s,e,t,n)>0)for(let a=e;a<t;a+=n)r=eh(a/n|0,s[a],s[a+1],r);else for(let a=t-n;a>=e;a-=n)r=eh(a/n|0,s[a],s[a+1],r);return r&&Ms(r,r.next)&&(or(r),r=r.next),r}function zi(s,e){if(!s)return s;e||(e=s);let t=s,n;do if(n=!1,!t.steiner&&(Ms(t,t.next)||Nt(t.prev,t,t.next)===0)){if(or(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function rr(s,e,t,n,i,r,a){if(!s)return;!a&&r&&hp(s,n,i,r);let o=s;for(;s.prev!==s.next;){const c=s.prev,l=s.next;if(r?np(s,n,i,r):tp(s)){e.push(c.i,s.i,l.i),or(s),s=l.next,o=l.next;continue}if(s=l,s===o){a?a===1?(s=ip(zi(s),e),rr(s,e,t,n,i,r,2)):a===2&&sp(s,e,t,n,i,r):rr(zi(s),e,t,n,i,r,1);break}}}function tp(s){const e=s.prev,t=s,n=s.next;if(Nt(e,t,n)>=0)return!1;const i=e.x,r=t.x,a=n.x,o=e.y,c=t.y,l=n.y,u=Math.min(i,r,a),d=Math.min(o,c,l),h=Math.max(i,r,a),f=Math.max(o,c,l);let p=n.next;for(;p!==e;){if(p.x>=u&&p.x<=h&&p.y>=d&&p.y<=f&&qs(i,o,r,c,a,l,p.x,p.y)&&Nt(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function np(s,e,t,n){const i=s.prev,r=s,a=s.next;if(Nt(i,r,a)>=0)return!1;const o=i.x,c=r.x,l=a.x,u=i.y,d=r.y,h=a.y,f=Math.min(o,c,l),p=Math.min(u,d,h),g=Math.max(o,c,l),m=Math.max(u,d,h),x=ml(f,p,e,t,n),_=ml(g,m,e,t,n);let y=s.prevZ,M=s.nextZ;for(;y&&y.z>=x&&M&&M.z<=_;){if(y.x>=f&&y.x<=g&&y.y>=p&&y.y<=m&&y!==i&&y!==a&&qs(o,u,c,d,l,h,y.x,y.y)&&Nt(y.prev,y,y.next)>=0||(y=y.prevZ,M.x>=f&&M.x<=g&&M.y>=p&&M.y<=m&&M!==i&&M!==a&&qs(o,u,c,d,l,h,M.x,M.y)&&Nt(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;y&&y.z>=x;){if(y.x>=f&&y.x<=g&&y.y>=p&&y.y<=m&&y!==i&&y!==a&&qs(o,u,c,d,l,h,y.x,y.y)&&Nt(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;M&&M.z<=_;){if(M.x>=f&&M.x<=g&&M.y>=p&&M.y<=m&&M!==i&&M!==a&&qs(o,u,c,d,l,h,M.x,M.y)&&Nt(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function ip(s,e){let t=s;do{const n=t.prev,i=t.next.next;!Ms(n,i)&&ku(n,t,t.next,i)&&ar(n,i)&&ar(i,n)&&(e.push(n.i,t.i,i.i),or(t),or(t.next),t=s=i),t=t.next}while(t!==s);return zi(t)}function sp(s,e,t,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&fp(a,o)){let c=Ou(a,o);a=zi(a,a.next),c=zi(c,c.next),rr(a,e,t,n,i,r,0),rr(c,e,t,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function rp(s,e,t,n){const i=[];for(let r=0,a=e.length;r<a;r++){const o=e[r]*n,c=r<a-1?e[r+1]*n:s.length,l=Fu(s,o,c,n,!1);l===l.next&&(l.steiner=!0),i.push(dp(l))}i.sort(ap);for(let r=0;r<i.length;r++)t=op(i[r],t);return t}function ap(s,e){let t=s.x-e.x;if(t===0&&(t=s.y-e.y,t===0)){const n=(s.next.y-s.y)/(s.next.x-s.x),i=(e.next.y-e.y)/(e.next.x-e.x);t=n-i}return t}function op(s,e){const t=lp(s,e);if(!t)return e;const n=Ou(t,s);return zi(n,n.next),zi(t,t.next)}function lp(s,e){let t=e;const n=s.x,i=s.y;let r=-1/0,a;if(Ms(s,t))return t;do{if(Ms(s,t.next))return t.next;if(i<=t.y&&i>=t.next.y&&t.next.y!==t.y){const d=t.x+(i-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=n&&d>r&&(r=d,a=t.x<t.next.x?t:t.next,d===n))return a}t=t.next}while(t!==e);if(!a)return null;const o=a,c=a.x,l=a.y;let u=1/0;t=a;do{if(n>=t.x&&t.x>=c&&n!==t.x&&zu(i<l?n:r,i,c,l,i<l?r:n,i,t.x,t.y)){const d=Math.abs(i-t.y)/(n-t.x);ar(t,s)&&(d<u||d===u&&(t.x>a.x||t.x===a.x&&cp(a,t)))&&(a=t,u=d)}t=t.next}while(t!==o);return a}function cp(s,e){return Nt(s.prev,s,e.prev)<0&&Nt(e.next,s,s.next)<0}function hp(s,e,t,n){let i=s;do i.z===0&&(i.z=ml(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,up(i)}function up(s){let e,t=1;do{let n=s,i;s=null;let r=null;for(e=0;n;){e++;let a=n,o=0;for(let l=0;l<t&&(o++,a=a.nextZ,!!a);l++);let c=t;for(;o>0||c>0&&a;)o!==0&&(c===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,c--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,t*=2}while(e>1);return s}function ml(s,e,t,n,i){return s=(s-t)*i|0,e=(e-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,s|e<<1}function dp(s){let e=s,t=s;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==s);return t}function zu(s,e,t,n,i,r,a,o){return(i-a)*(e-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(i-a)*(n-o)}function qs(s,e,t,n,i,r,a,o){return!(s===a&&e===o)&&zu(s,e,t,n,i,r,a,o)}function fp(s,e){return s.next.i!==e.i&&s.prev.i!==e.i&&!pp(s,e)&&(ar(s,e)&&ar(e,s)&&mp(s,e)&&(Nt(s.prev,s,e.prev)||Nt(s,e.prev,e))||Ms(s,e)&&Nt(s.prev,s,s.next)>0&&Nt(e.prev,e,e.next)>0)}function Nt(s,e,t){return(e.y-s.y)*(t.x-e.x)-(e.x-s.x)*(t.y-e.y)}function Ms(s,e){return s.x===e.x&&s.y===e.y}function ku(s,e,t,n){const i=Wr(Nt(s,e,t)),r=Wr(Nt(s,e,n)),a=Wr(Nt(t,n,s)),o=Wr(Nt(t,n,e));return!!(i!==r&&a!==o||i===0&&Vr(s,t,e)||r===0&&Vr(s,n,e)||a===0&&Vr(t,s,n)||o===0&&Vr(t,e,n))}function Vr(s,e,t){return e.x<=Math.max(s.x,t.x)&&e.x>=Math.min(s.x,t.x)&&e.y<=Math.max(s.y,t.y)&&e.y>=Math.min(s.y,t.y)}function Wr(s){return s>0?1:s<0?-1:0}function pp(s,e){let t=s;do{if(t.i!==s.i&&t.next.i!==s.i&&t.i!==e.i&&t.next.i!==e.i&&ku(t,t.next,s,e))return!0;t=t.next}while(t!==s);return!1}function ar(s,e){return Nt(s.prev,s,s.next)<0?Nt(s,e,s.next)>=0&&Nt(s,s.prev,e)>=0:Nt(s,e,s.prev)<0||Nt(s,s.next,e)<0}function mp(s,e){let t=s,n=!1;const i=(s.x+e.x)/2,r=(s.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&i<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==s);return n}function Ou(s,e){const t=gl(s.i,s.x,s.y),n=gl(e.i,e.x,e.y),i=s.next,r=e.prev;return s.next=e,e.prev=s,t.next=i,i.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function eh(s,e,t,n){const i=gl(s,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function or(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function gl(s,e,t){return{i:s,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function gp(s,e,t,n){let i=0;for(let r=e,a=t-n;r<t;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class xp{static triangulate(e,t,n=2){return ep(e,t,n)}}class fs{static area(e){const t=e.length;let n=0;for(let i=t-1,r=0;r<t;i=r++)n+=e[i].x*e[r].y-e[r].x*e[i].y;return n*.5}static isClockWise(e){return fs.area(e)<0}static triangulateShape(e,t){const n=[],i=[],r=[];th(e),nh(n,e);let a=e.length;t.forEach(th);for(let c=0;c<t.length;c++)i.push(a),a+=t[c].length,nh(n,t[c]);const o=xp.triangulate(n,i);for(let c=0;c<o.length;c+=3)r.push(o.slice(c,c+3));return r}}function th(s){const e=s.length;e>2&&s[e-1].equals(s[0])&&s.pop()}function nh(s,e){for(let t=0;t<e.length;t++)s.push(e[t].x),s.push(e[t].y)}class La extends Tt{constructor(e=new ql([new re(.5,.5),new re(-.5,.5),new re(-.5,-.5),new re(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const n=this,i=[],r=[];for(let o=0,c=e.length;o<c;o++){const l=e[o];a(l)}this.setAttribute("position",new rt(i,3)),this.setAttribute("uv",new rt(r,2)),this.computeVertexNormals();function a(o){const c=[],l=t.curveSegments!==void 0?t.curveSegments:12,u=t.steps!==void 0?t.steps:1,d=t.depth!==void 0?t.depth:1;let h=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,p=t.bevelSize!==void 0?t.bevelSize:f-.1,g=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3;const x=t.extrudePath,_=t.UVGenerator!==void 0?t.UVGenerator:vp;let y,M=!1,E,w,v,S;if(x){y=x.getSpacedPoints(u),M=!0,h=!1;const ae=x.isCatmullRomCurve3?x.closed:!1;E=x.computeFrenetFrames(u,ae),w=new k,v=new k,S=new k}h||(m=0,f=0,p=0,g=0);const L=o.extractPoints(l);let C=L.shape;const D=L.holes;!fs.isClockWise(C)&&(C=C.reverse());for(let ae=0,ge=D.length;ae<ge;ae++){const fe=D[ae];fs.isClockWise(fe)&&(D[ae]=fe.reverse())}function I(ae){const fe=10000000000000001e-36;let Pe=ae[0];for(let ye=1;ye<=ae.length;ye++){const Je=ye%ae.length,ke=ae[Je],at=ke.x-Pe.x,ct=ke.y-Pe.y,gt=at*at+ct*ct,V=Math.max(Math.abs(ke.x),Math.abs(ke.y),Math.abs(Pe.x),Math.abs(Pe.y)),zt=fe*V*V;if(gt<=zt){ae.splice(Je,1),ye--;continue}Pe=ke}}I(C),D.forEach(I);const U=D.length,P=C;for(let ae=0;ae<U;ae++){const ge=D[ae];C=C.concat(ge)}function B(ae,ge,fe){return ge||mt("ExtrudeGeometry: vec does not exist"),ae.clone().addScaledVector(ge,fe)}const G=C.length;function q(ae,ge,fe){let Pe,ye,Je;const ke=ae.x-ge.x,at=ae.y-ge.y,ct=fe.x-ae.x,gt=fe.y-ae.y,V=ke*ke+at*at,zt=ke*gt-at*ct;if(Math.abs(zt)>Number.EPSILON){const ot=Math.sqrt(V),St=Math.sqrt(ct*ct+gt*gt),pe=ge.x-at/ot,Lt=ge.y+ke/ot,We=fe.x-gt/St,Ye=fe.y+ct/St,N=((We-pe)*gt-(Ye-Lt)*ct)/(ke*gt-at*ct);Pe=pe+ke*N-ae.x,ye=Lt+at*N-ae.y;const T=Pe*Pe+ye*ye;if(T<=2)return new re(Pe,ye);Je=Math.sqrt(T/2)}else{let ot=!1;ke>Number.EPSILON?ct>Number.EPSILON&&(ot=!0):ke<-Number.EPSILON?ct<-Number.EPSILON&&(ot=!0):Math.sign(at)===Math.sign(gt)&&(ot=!0),ot?(Pe=-at,ye=ke,Je=Math.sqrt(V)):(Pe=ke,ye=at,Je=Math.sqrt(V/2))}return new re(Pe/Je,ye/Je)}const X=[];for(let ae=0,ge=P.length,fe=ge-1,Pe=ae+1;ae<ge;ae++,fe++,Pe++)fe===ge&&(fe=0),Pe===ge&&(Pe=0),X[ae]=q(P[ae],P[fe],P[Pe]);const ie=[];let ue,W=X.concat();for(let ae=0,ge=U;ae<ge;ae++){const fe=D[ae];ue=[];for(let Pe=0,ye=fe.length,Je=ye-1,ke=Pe+1;Pe<ye;Pe++,Je++,ke++)Je===ye&&(Je=0),ke===ye&&(ke=0),ue[Pe]=q(fe[Pe],fe[Je],fe[ke]);ie.push(ue),W=W.concat(ue)}let he;if(m===0)he=fs.triangulateShape(P,D);else{const ae=[],ge=[];for(let fe=0;fe<m;fe++){const Pe=fe/m,ye=f*Math.cos(Pe*Math.PI/2),Je=p*Math.sin(Pe*Math.PI/2)+g;for(let ke=0,at=P.length;ke<at;ke++){const ct=B(P[ke],X[ke],Je);He(ct.x,ct.y,-ye),Pe===0&&ae.push(ct)}for(let ke=0,at=U;ke<at;ke++){const ct=D[ke];ue=ie[ke];const gt=[];for(let V=0,zt=ct.length;V<zt;V++){const ot=B(ct[V],ue[V],Je);He(ot.x,ot.y,-ye),Pe===0&&gt.push(ot)}Pe===0&&ge.push(gt)}}he=fs.triangulateShape(ae,ge)}const K=he.length,be=p+g;for(let ae=0;ae<G;ae++){const ge=h?B(C[ae],W[ae],be):C[ae];M?(v.copy(E.normals[0]).multiplyScalar(ge.x),w.copy(E.binormals[0]).multiplyScalar(ge.y),S.copy(y[0]).add(v).add(w),He(S.x,S.y,S.z)):He(ge.x,ge.y,0)}for(let ae=1;ae<=u;ae++)for(let ge=0;ge<G;ge++){const fe=h?B(C[ge],W[ge],be):C[ge];M?(v.copy(E.normals[ae]).multiplyScalar(fe.x),w.copy(E.binormals[ae]).multiplyScalar(fe.y),S.copy(y[ae]).add(v).add(w),He(S.x,S.y,S.z)):He(fe.x,fe.y,d/u*ae)}for(let ae=m-1;ae>=0;ae--){const ge=ae/m,fe=f*Math.cos(ge*Math.PI/2),Pe=p*Math.sin(ge*Math.PI/2)+g;for(let ye=0,Je=P.length;ye<Je;ye++){const ke=B(P[ye],X[ye],Pe);He(ke.x,ke.y,d+fe)}for(let ye=0,Je=D.length;ye<Je;ye++){const ke=D[ye];ue=ie[ye];for(let at=0,ct=ke.length;at<ct;at++){const gt=B(ke[at],ue[at],Pe);M?He(gt.x,gt.y+y[u-1].y,y[u-1].x+fe):He(gt.x,gt.y,d+fe)}}}Ne(),Ge();function Ne(){const ae=i.length/3;if(h){let ge=0,fe=G*ge;for(let Pe=0;Pe<K;Pe++){const ye=he[Pe];At(ye[2]+fe,ye[1]+fe,ye[0]+fe)}ge=u+m*2,fe=G*ge;for(let Pe=0;Pe<K;Pe++){const ye=he[Pe];At(ye[0]+fe,ye[1]+fe,ye[2]+fe)}}else{for(let ge=0;ge<K;ge++){const fe=he[ge];At(fe[2],fe[1],fe[0])}for(let ge=0;ge<K;ge++){const fe=he[ge];At(fe[0]+G*u,fe[1]+G*u,fe[2]+G*u)}}n.addGroup(ae,i.length/3-ae,0)}function Ge(){const ae=i.length/3;let ge=0;Ee(P,ge),ge+=P.length;for(let fe=0,Pe=D.length;fe<Pe;fe++){const ye=D[fe];Ee(ye,ge),ge+=ye.length}n.addGroup(ae,i.length/3-ae,1)}function Ee(ae,ge){let fe=ae.length;for(;--fe>=0;){const Pe=fe;let ye=fe-1;ye<0&&(ye=ae.length-1);for(let Je=0,ke=u+m*2;Je<ke;Je++){const at=G*Je,ct=G*(Je+1),gt=ge+Pe+at,V=ge+ye+at,zt=ge+ye+ct,ot=ge+Pe+ct;Ve(gt,V,zt,ot)}}}function He(ae,ge,fe){c.push(ae),c.push(ge),c.push(fe)}function At(ae,ge,fe){it(ae),it(ge),it(fe);const Pe=i.length/3,ye=_.generateTopUV(n,i,Pe-3,Pe-2,Pe-1);dt(ye[0]),dt(ye[1]),dt(ye[2])}function Ve(ae,ge,fe,Pe){it(ae),it(ge),it(Pe),it(ge),it(fe),it(Pe);const ye=i.length/3,Je=_.generateSideWallUV(n,i,ye-6,ye-3,ye-2,ye-1);dt(Je[0]),dt(Je[1]),dt(Je[3]),dt(Je[1]),dt(Je[2]),dt(Je[3])}function it(ae){i.push(c[ae*3+0]),i.push(c[ae*3+1]),i.push(c[ae*3+2])}function dt(ae){r.push(ae.x),r.push(ae.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return _p(t,n,e)}static fromJSON(e,t){const n=[];for(let r=0,a=e.shapes.length;r<a;r++){const o=t[e.shapes[r]];n.push(o)}const i=e.options.extrudePath;return i!==void 0&&(e.options.extrudePath=new pl[i.type]().fromJSON(i)),new La(n,e.options)}}const vp={generateTopUV:function(s,e,t,n,i){const r=e[t*3],a=e[t*3+1],o=e[n*3],c=e[n*3+1],l=e[i*3],u=e[i*3+1];return[new re(r,a),new re(o,c),new re(l,u)]},generateSideWallUV:function(s,e,t,n,i,r){const a=e[t*3],o=e[t*3+1],c=e[t*3+2],l=e[n*3],u=e[n*3+1],d=e[n*3+2],h=e[i*3],f=e[i*3+1],p=e[i*3+2],g=e[r*3],m=e[r*3+1],x=e[r*3+2];return Math.abs(o-u)<Math.abs(a-l)?[new re(a,1-c),new re(l,1-d),new re(h,1-p),new re(g,1-x)]:[new re(o,1-c),new re(u,1-d),new re(f,1-p),new re(m,1-x)]}};function _p(s,e,t){if(t.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){const r=s[n];t.shapes.push(r.uuid)}else t.shapes.push(s.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class hr extends Tt{constructor(e=[new re(0,-.5),new re(.5,0),new re(0,.5)],t=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=st(i,0,Math.PI*2);const r=[],a=[],o=[],c=[],l=[],u=1/t,d=new k,h=new re,f=new k,p=new k,g=new k;let m=0,x=0;for(let _=0;_<=e.length-1;_++)switch(_){case 0:m=e[_+1].x-e[_].x,x=e[_+1].y-e[_].y,f.x=x*1,f.y=-m,f.z=x*0,g.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:g.normalize(),c.push(g.x,g.y,g.z);break;default:m=e[_+1].x-e[_].x,x=e[_+1].y-e[_].y,f.x=x*1,f.y=-m,f.z=x*0,p.copy(f),f.x+=g.x,f.y+=g.y,f.z+=g.z,f.normalize(),c.push(f.x,f.y,f.z),g.copy(p)}for(let _=0;_<=t;_++){const y=n+_*u*i,M=Math.sin(y),E=Math.cos(y);for(let w=0;w<=e.length-1;w++){d.x=e[w].x*M,d.y=e[w].y,d.z=e[w].x*E,a.push(d.x,d.y,d.z),h.x=_/t,h.y=w/(e.length-1),o.push(h.x,h.y);const v=c[3*w+0]*M,S=c[3*w+1],L=c[3*w+0]*E;l.push(v,S,L)}}for(let _=0;_<t;_++)for(let y=0;y<e.length-1;y++){const M=y+_*e.length,E=M,w=M+e.length,v=M+e.length+1,S=M+1;r.push(E,w,S),r.push(v,S,w)}this.setIndex(r),this.setAttribute("position",new rt(a,3)),this.setAttribute("uv",new rt(o,2)),this.setAttribute("normal",new rt(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new hr(e.points,e.segments,e.phiStart,e.phiLength)}}class kn extends Tt{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};const r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(i),l=o+1,u=c+1,d=e/o,h=t/c,f=[],p=[],g=[],m=[];for(let x=0;x<u;x++){const _=x*h-a;for(let y=0;y<l;y++){const M=y*d-r;p.push(M,-_,0),g.push(0,0,1),m.push(y/o),m.push(1-x/c)}}for(let x=0;x<c;x++)for(let _=0;_<o;_++){const y=_+l*x,M=_+l*(x+1),E=_+1+l*(x+1),w=_+1+l*x;f.push(y,M,w),f.push(M,E,w)}this.setIndex(f),this.setAttribute("position",new rt(p,3)),this.setAttribute("normal",new rt(g,3)),this.setAttribute("uv",new rt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new kn(e.width,e.height,e.widthSegments,e.heightSegments)}}class Gn extends Tt{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(a+o,Math.PI);let l=0;const u=[],d=new k,h=new k,f=[],p=[],g=[],m=[];for(let x=0;x<=n;x++){const _=[],y=x/n,M=a+y*o,E=e*Math.cos(M),w=Math.sqrt(e*e-E*E);let v=0;x===0&&a===0?v=.5/t:x===n&&c===Math.PI&&(v=-.5/t);for(let S=0;S<=t;S++){const L=S/t,C=i+L*r;d.x=-w*Math.cos(C),d.y=E,d.z=w*Math.sin(C),p.push(d.x,d.y,d.z),h.copy(d).normalize(),g.push(h.x,h.y,h.z),m.push(L+v,1-y),_.push(l++)}u.push(_)}for(let x=0;x<n;x++)for(let _=0;_<t;_++){const y=u[x][_+1],M=u[x][_],E=u[x+1][_],w=u[x+1][_+1];(x!==0||a>0)&&f.push(y,M,w),(x!==n-1||c<Math.PI)&&f.push(M,E,w)}this.setIndex(f),this.setAttribute("position",new rt(p,3)),this.setAttribute("normal",new rt(g,3)),this.setAttribute("uv",new rt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Gn(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Mn extends Tt{constructor(e=1,t=.4,n=12,i=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),i=Math.floor(i);const c=[],l=[],u=[],d=[],h=new k,f=new k,p=new k;for(let g=0;g<=n;g++){const m=a+g/n*o;for(let x=0;x<=i;x++){const _=x/i*r;f.x=(e+t*Math.cos(m))*Math.cos(_),f.y=(e+t*Math.cos(m))*Math.sin(_),f.z=t*Math.sin(m),l.push(f.x,f.y,f.z),h.x=e*Math.cos(_),h.y=e*Math.sin(_),p.subVectors(f,h).normalize(),u.push(p.x,p.y,p.z),d.push(x/i),d.push(g/n)}}for(let g=1;g<=n;g++)for(let m=1;m<=i;m++){const x=(i+1)*g+m-1,_=(i+1)*(g-1)+m-1,y=(i+1)*(g-1)+m,M=(i+1)*g+m;c.push(x,_,M),c.push(_,y,M)}this.setIndex(c),this.setAttribute("position",new rt(l,3)),this.setAttribute("normal",new rt(u,3)),this.setAttribute("uv",new rt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Mn(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}}function ys(s){const e={};for(const t in s){e[t]={};for(const n in s[t]){const i=s[t][n];if(ih(i))i.isRenderTargetTexture?($e("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone();else if(Array.isArray(i))if(ih(i[0])){const r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();e[t][n]=r}else e[t][n]=i.slice();else e[t][n]=i}}return e}function sn(s){const e={};for(let t=0;t<s.length;t++){const n=ys(s[t]);for(const i in n)e[i]=n[i]}return e}function ih(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Mp(s){const e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function Bu(s){const e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ut.workingColorSpace}const lr={clone:ys,merge:sn};var yp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Sp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class an extends ri{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=yp,this.fragmentShader=Sp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ys(e.uniforms),this.uniformsGroups=Mp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const n in e.uniforms){const i=e.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=t[i.value]||null;break;case"c":this.uniforms[n].value=new Ke().setHex(i.value);break;case"v2":this.uniforms[n].value=new re().fromArray(i.value);break;case"v3":this.uniforms[n].value=new k().fromArray(i.value);break;case"v4":this.uniforms[n].value=new Pt().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Ze().fromArray(i.value);break;case"m4":this.uniforms[n].value=new _t().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Gu extends an{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class qe extends ri{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ke(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ke(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=xa,this.normalScale=new re(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ii,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class bp extends ri{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ke(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ke(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=xa,this.normalScale=new re(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ii,this.combine=Sl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class wp extends ri{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=tf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Ep extends ri{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class jl extends Ht{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ke(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class Hu extends jl{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ht.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ke(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){const t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}const vo=new _t,sh=new k,rh=new k;class Vu{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new re(512,512),this.mapType=fn,this.map=null,this.mapPass=null,this.matrix=new _t,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ir,this._frameExtents=new re(1,1),this._viewportCount=1,this._viewports=[new Pt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera;sh.setFromMatrixPosition(e.matrixWorld),t.position.copy(sh),rh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(rh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,i){vo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(vo,e.coordinateSystem,e.reversedDepth);const r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,c=i?i.x/r.x:0,l=i?i.y/r.y:0;e.coordinateSystem===nr||e.reversedDepth?t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),t.multiply(vo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Xr=new k,qr=new Bi,Dn=new k;class Wu extends Ht{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new _t,this.projectionMatrix=new _t,this.projectionMatrixInverse=new _t,this.coordinateSystem=Nn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Xr,qr,Dn),Dn.x===1&&Dn.y===1&&Dn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Xr,qr,Dn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){const i=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(Xr,qr,Dn),Dn.x===1&&Dn.y===1&&Dn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Xr,qr,Dn.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}}const hi=new k,ah=new re,oh=new re;class cn extends Wu{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=ul*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Ha*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ul*2*Math.atan(Math.tan(Ha*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){hi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(hi.x,hi.y).multiplyScalar(-e/hi.z),hi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(hi.x,hi.y).multiplyScalar(-e/hi.z)}getViewSize(e,t){return this.getViewBounds(e,ah,oh),t.subVectors(oh,ah)}setViewOffset(e,t,n,i,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Ha*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*i/c,t-=a.offsetY*n/l,i*=a.width/c,n*=a.height/l}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Tp extends Vu{constructor(){super(new cn(90,1,.5,500)),this.isPointLightShadow=!0}}class Ii extends jl{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Tp}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}}class Ia extends Wu{constructor(e=-1,t=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=i+t,c=i-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Ap extends Vu{constructor(){super(new Ia(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ss extends jl{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ht.DEFAULT_UP),this.updateMatrix(),this.target=new Ht,this.shadow=new Ap}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}const rs=-90,as=1;class Yl extends Ht{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new cn(rs,as,e,t);i.layers=this.layers,this.add(i);const r=new cn(rs,as,e,t);r.layers=this.layers,this.add(r);const a=new cn(rs,as,e,t);a.layers=this.layers,this.add(a);const o=new cn(rs,as,e,t);o.layers=this.layers,this.add(o);const c=new cn(rs,as,e,t);c.layers=this.layers,this.add(c);const l=new cn(rs,as,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,r,a,o,c]=t;for(const l of t)this.remove(l);if(e===Nn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===nr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,c,l,u]=this.children,d=e.getRenderTarget(),h=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;const g=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=g,e.setRenderTarget(n,5,i),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(d,h,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class Rp extends cn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}class Cp{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=Pp.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}}function Pp(){this._document.hidden===!1&&this.reset()}function lh(s,e,t,n){const i=Np(n);switch(t){case fu:return s*e;case Ca:return s*e/i.components*i.byteLength;case Ll:return s*e/i.components*i.byteLength;case Fi:return s*e*2/i.components*i.byteLength;case Il:return s*e*2/i.components*i.byteLength;case pu:return s*e*3/i.components*i.byteLength;case On:return s*e*4/i.components*i.byteLength;case Dl:return s*e*4/i.components*i.byteLength;case ia:case sa:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case ra:case aa:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Fo:case ko:return Math.max(s,16)*Math.max(e,8)/4;case Uo:case zo:return Math.max(s,8)*Math.max(e,8)/2;case Oo:case Bo:case Ho:case Vo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Go:case ma:case Wo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Xo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case qo:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case jo:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case Yo:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case $o:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case Ko:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case Zo:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case Jo:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case Qo:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case el:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case tl:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case nl:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case il:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case sl:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case rl:case al:case ol:return Math.ceil(s/4)*Math.ceil(e/4)*16;case ll:case cl:return Math.ceil(s/4)*Math.ceil(e/4)*8;case ga:case hl:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Np(s){switch(s){case fn:case cu:return{byteLength:1,components:1};case tr:case hu:case on:return{byteLength:2,components:1};case Pl:case Nl:return{byteLength:2,components:4};case Bn:case Cl:case pn:return{byteLength:4,components:1};case uu:case du:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:yl}}));typeof window<"u"&&(window.__THREE__?$e("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=yl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Xu(){let s=null,e=!1,t=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),t(r,a)}return{start:function(){e!==!0&&t!==null&&s!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function Lp(s){const e=new WeakMap;function t(c,l){const u=c.array,d=c.usage,h=u.byteLength,f=s.createBuffer();s.bindBuffer(l,f),s.bufferData(l,u,d),c.onUploadCallback();let p;if(u instanceof Float32Array)p=s.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)p=s.HALF_FLOAT;else if(u instanceof Uint16Array)p=s.UNSIGNED_SHORT;else if(u instanceof Int16Array)p=s.SHORT;else if(u instanceof Uint32Array)p=s.UNSIGNED_INT;else if(u instanceof Int32Array)p=s.INT;else if(u instanceof Int8Array)p=s.BYTE;else if(u instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:f,type:p,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:h}}function n(c,l,u){const d=l.array,h=l.updateRanges;if(s.bindBuffer(u,c),h.length===0)s.bufferSubData(u,0,d);else{h.sort(i);let f=0;for(let p=1;p<h.length;p++){const g=h[f],m=h[p];m.start<=g.start+g.count+1?g.count=Math.max(g.count,m.start+m.count-g.start):(++f,h[f]=m)}h.length=f+1;for(let p=0,g=h.length;p<g;p++){const m=h[p];s.bufferSubData(u,m.start*d.BYTES_PER_ELEMENT,d,m.start,m.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);const l=e.get(c);l&&(s.deleteBuffer(l.buffer),e.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){const d=e.get(c);(!d||d.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}const u=e.get(c);if(u===void 0)e.set(c,t(c,l));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,c,l),u.version=c.version}}return{get:r,remove:a,update:o}}var Ip=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Dp=`#ifdef USE_ALPHAHASH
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
#endif`,Up=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Fp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,kp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Op=`#ifdef USE_AOMAP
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
#endif`,Bp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Gp=`#ifdef USE_BATCHING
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
#endif`,Hp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Vp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Wp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Xp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,qp=`#ifdef USE_IRIDESCENCE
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
#endif`,jp=`#ifdef USE_BUMPMAP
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
#endif`,Yp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,$p=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Kp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Zp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Jp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Qp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,e0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,t0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,n0=`#define PI 3.141592653589793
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
} // validated`,i0=`vec3 transformedNormal = objectNormal;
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
#endif`,s0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,r0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,a0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,o0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,l0="gl_FragColor = linearToOutputTexel( gl_FragColor );",c0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,h0=`#ifdef USE_ENVMAP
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
#endif`,u0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,d0=`#ifdef USE_ENVMAP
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
#endif`,f0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,p0=`#ifdef USE_ENVMAP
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
#endif`,m0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,g0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,x0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,v0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,_0=`#ifdef USE_GRADIENTMAP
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
}`,M0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,y0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,S0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,b0=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,w0=`#ifdef USE_ANISOTROPY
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
#endif`,E0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,T0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,A0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,R0=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,C0=`PhysicalMaterial material;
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
#endif`,P0=`uniform sampler2D dfgLUT;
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
}`,N0=`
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
#endif`,L0=`#if defined( RE_IndirectDiffuse )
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
#endif`,I0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,D0=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,U0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,F0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,z0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,k0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,O0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,B0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,G0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,H0=`#if defined( USE_POINTS_UV )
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
#endif`,V0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,W0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,X0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,q0=`#if defined( USE_MORPHCOLORS )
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
#endif`,j0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Y0=`#ifdef USE_MORPHTARGETS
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
#endif`,$0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,K0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Z0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,J0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Q0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,em=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,tm=`#ifdef USE_NORMALMAP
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
#endif`,nm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,im=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,sm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,rm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,am=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,om=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,lm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,cm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,hm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,um=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,dm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,fm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,pm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,mm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,gm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,xm=`float getShadowMask() {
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
}`,vm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,_m=`#ifdef USE_SKINNING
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
#endif`,Mm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ym=`#ifdef USE_SKINNING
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
#endif`,Sm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,bm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,wm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Em=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Tm=`#ifdef USE_TRANSMISSION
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
#endif`,Am=`#ifdef USE_TRANSMISSION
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
#endif`,Rm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Cm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Pm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Nm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Lm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Im=`uniform sampler2D t2D;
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
}`,Dm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Um=`uniform float backgroundBlurriness;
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
}`,Fm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,km=`#include <common>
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
}`,Om=`#if DEPTH_PACKING == 3200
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
}`,Bm=`#define DISTANCE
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
}`,Gm=`#define DISTANCE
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
}`,Hm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Vm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wm=`uniform float scale;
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
}`,Xm=`uniform vec3 diffuse;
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
}`,qm=`#include <common>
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
}`,jm=`uniform vec3 diffuse;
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
}`,Ym=`#define LAMBERT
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
}`,$m=`#define LAMBERT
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
}`,Km=`#define MATCAP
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
}`,Zm=`#define MATCAP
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
}`,Jm=`#define NORMAL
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
}`,Qm=`#define NORMAL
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
}`,eg=`#define PHONG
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
}`,tg=`#define PHONG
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
}`,ng=`#define STANDARD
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
}`,ig=`#define STANDARD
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
}`,sg=`#define TOON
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
}`,rg=`#define TOON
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
}`,ag=`uniform float size;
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
}`,og=`uniform vec3 diffuse;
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
}`,lg=`#include <common>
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
}`,cg=`uniform vec3 color;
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
}`,hg=`uniform float rotation;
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
}`,ug=`uniform vec3 diffuse;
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
}`,nt={alphahash_fragment:Ip,alphahash_pars_fragment:Dp,alphamap_fragment:Up,alphamap_pars_fragment:Fp,alphatest_fragment:zp,alphatest_pars_fragment:kp,aomap_fragment:Op,aomap_pars_fragment:Bp,batching_pars_vertex:Gp,batching_vertex:Hp,begin_vertex:Vp,beginnormal_vertex:Wp,bsdfs:Xp,iridescence_fragment:qp,bumpmap_pars_fragment:jp,clipping_planes_fragment:Yp,clipping_planes_pars_fragment:$p,clipping_planes_pars_vertex:Kp,clipping_planes_vertex:Zp,color_fragment:Jp,color_pars_fragment:Qp,color_pars_vertex:e0,color_vertex:t0,common:n0,defaultnormal_vertex:i0,displacementmap_pars_vertex:s0,displacementmap_vertex:r0,emissivemap_fragment:a0,emissivemap_pars_fragment:o0,colorspace_fragment:l0,colorspace_pars_fragment:c0,envmap_fragment:h0,envmap_common_pars_fragment:u0,envmap_pars_fragment:d0,envmap_pars_vertex:f0,envmap_physical_pars_fragment:w0,envmap_vertex:p0,fog_vertex:m0,fog_pars_vertex:g0,fog_fragment:x0,fog_pars_fragment:v0,gradientmap_pars_fragment:_0,lightmap_pars_fragment:M0,lights_lambert_fragment:y0,lights_lambert_pars_fragment:S0,lights_pars_begin:b0,lights_toon_fragment:E0,lights_toon_pars_fragment:T0,lights_phong_fragment:A0,lights_phong_pars_fragment:R0,lights_physical_fragment:C0,lights_physical_pars_fragment:P0,lights_fragment_begin:N0,lights_fragment_maps:L0,lights_fragment_end:I0,lightprobes_pars_fragment:D0,logdepthbuf_fragment:U0,logdepthbuf_pars_fragment:F0,logdepthbuf_pars_vertex:z0,logdepthbuf_vertex:k0,map_fragment:O0,map_pars_fragment:B0,map_particle_fragment:G0,map_particle_pars_fragment:H0,metalnessmap_fragment:V0,metalnessmap_pars_fragment:W0,morphinstance_vertex:X0,morphcolor_vertex:q0,morphnormal_vertex:j0,morphtarget_pars_vertex:Y0,morphtarget_vertex:$0,normal_fragment_begin:K0,normal_fragment_maps:Z0,normal_pars_fragment:J0,normal_pars_vertex:Q0,normal_vertex:em,normalmap_pars_fragment:tm,clearcoat_normal_fragment_begin:nm,clearcoat_normal_fragment_maps:im,clearcoat_pars_fragment:sm,iridescence_pars_fragment:rm,opaque_fragment:am,packing:om,premultiplied_alpha_fragment:lm,project_vertex:cm,dithering_fragment:hm,dithering_pars_fragment:um,roughnessmap_fragment:dm,roughnessmap_pars_fragment:fm,shadowmap_pars_fragment:pm,shadowmap_pars_vertex:mm,shadowmap_vertex:gm,shadowmask_pars_fragment:xm,skinbase_vertex:vm,skinning_pars_vertex:_m,skinning_vertex:Mm,skinnormal_vertex:ym,specularmap_fragment:Sm,specularmap_pars_fragment:bm,tonemapping_fragment:wm,tonemapping_pars_fragment:Em,transmission_fragment:Tm,transmission_pars_fragment:Am,uv_pars_fragment:Rm,uv_pars_vertex:Cm,uv_vertex:Pm,worldpos_vertex:Nm,background_vert:Lm,background_frag:Im,backgroundCube_vert:Dm,backgroundCube_frag:Um,cube_vert:Fm,cube_frag:zm,depth_vert:km,depth_frag:Om,distance_vert:Bm,distance_frag:Gm,equirect_vert:Hm,equirect_frag:Vm,linedashed_vert:Wm,linedashed_frag:Xm,meshbasic_vert:qm,meshbasic_frag:jm,meshlambert_vert:Ym,meshlambert_frag:$m,meshmatcap_vert:Km,meshmatcap_frag:Zm,meshnormal_vert:Jm,meshnormal_frag:Qm,meshphong_vert:eg,meshphong_frag:tg,meshphysical_vert:ng,meshphysical_frag:ig,meshtoon_vert:sg,meshtoon_frag:rg,points_vert:ag,points_frag:og,shadow_vert:lg,shadow_frag:cg,sprite_vert:hg,sprite_frag:ug};class $l extends ln{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Pu(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new _i(5,5,5),r=new an({name:"CubemapFromEquirect",uniforms:ys(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:jt,blending:Pi});r.uniforms.tEquirect.value=t;const a=new Se(i,r),o=t.minFilter;return t.minFilter===gs&&(t.minFilter=rn),new Yl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(r)}}class qu{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Yl(1,10,null),this._boxMesh=new Se(new _i(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===xi||e.mapping===Ui?(this._cubemapMaterial===null&&(this._cubemapMaterial=hh(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=ch(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){const i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=e,r.activeMipmapLevel=t;const a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=hh(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ch(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Ea(s,e,t){return new $l(s,{minFilter:gs,generateMipmaps:e,type:on,colorSpace:va,depthBuffer:t})}function Ts(s,e,t){return new an({name:s,uniforms:e,vertexShader:nt.cube_vert,fragmentShader:t,side:jt,blending:Pi,depthTest:!1,depthWrite:!1})}function ch(s){return Ts(s+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function hh(s){return Ts(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}const dg=256,uh=256,fg=512;class pg{constructor(e){this._cubeMapGenerator=new qu(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){const i=t*9-1,r=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,a=Math.min(Math.max(dl(6/r),16),dg),o=Math.min(2*a,uh),c=2/o,l=2/a,u=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Ea(a,!1,!1),n.texture.minFilter=rn);const d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=mg());const h=this._blurMaterial.uniforms;return h.envMap.value=d.texture,h.falloff.value=-.5/(u*u),h.level.value=Math.log2(d.width/o),h.sourceSize.value=o,h.radius.value=a>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){const t=e.image,i=e.mapping===xi||e.mapping===Ui?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(dl(i),uh),fg);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Ea(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function mg(){return Ts("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}const Re={common:{diffuse:{value:new Ke(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ze}},envmap:{envMap:{value:null},envMapRotation:{value:new Ze},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ze},normalScale:{value:new re(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ke(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ke(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0},uvTransform:{value:new Ze}},sprite:{diffuse:{value:new Ke(16777215)},opacity:{value:1},center:{value:new re(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}}},zn={basic:{uniforms:sn([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.fog]),vertexShader:nt.meshbasic_vert,fragmentShader:nt.meshbasic_frag},lambert:{uniforms:sn([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,Re.lights,{emissive:{value:new Ke(0)},envMapIntensity:{value:1}}]),vertexShader:nt.meshlambert_vert,fragmentShader:nt.meshlambert_frag},phong:{uniforms:sn([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,Re.lights,{emissive:{value:new Ke(0)},specular:{value:new Ke(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:nt.meshphong_vert,fragmentShader:nt.meshphong_frag},standard:{uniforms:sn([Re.common,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.roughnessmap,Re.metalnessmap,Re.fog,Re.lights,{emissive:{value:new Ke(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:nt.meshphysical_vert,fragmentShader:nt.meshphysical_frag},toon:{uniforms:sn([Re.common,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.gradientmap,Re.fog,Re.lights,{emissive:{value:new Ke(0)}}]),vertexShader:nt.meshtoon_vert,fragmentShader:nt.meshtoon_frag},matcap:{uniforms:sn([Re.common,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,{matcap:{value:null}}]),vertexShader:nt.meshmatcap_vert,fragmentShader:nt.meshmatcap_frag},points:{uniforms:sn([Re.points,Re.fog]),vertexShader:nt.points_vert,fragmentShader:nt.points_frag},dashed:{uniforms:sn([Re.common,Re.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:nt.linedashed_vert,fragmentShader:nt.linedashed_frag},depth:{uniforms:sn([Re.common,Re.displacementmap]),vertexShader:nt.depth_vert,fragmentShader:nt.depth_frag},normal:{uniforms:sn([Re.common,Re.bumpmap,Re.normalmap,Re.displacementmap,{opacity:{value:1}}]),vertexShader:nt.meshnormal_vert,fragmentShader:nt.meshnormal_frag},sprite:{uniforms:sn([Re.sprite,Re.fog]),vertexShader:nt.sprite_vert,fragmentShader:nt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:nt.background_vert,fragmentShader:nt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ze}},vertexShader:nt.backgroundCube_vert,fragmentShader:nt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:nt.cube_vert,fragmentShader:nt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:nt.equirect_vert,fragmentShader:nt.equirect_frag},distance:{uniforms:sn([Re.common,Re.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:nt.distance_vert,fragmentShader:nt.distance_frag},shadow:{uniforms:sn([Re.lights,Re.fog,{color:{value:new Ke(0)},opacity:{value:1}}]),vertexShader:nt.shadow_vert,fragmentShader:nt.shadow_frag}};zn.physical={uniforms:sn([zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ze},clearcoatNormalScale:{value:new re(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ze},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ze},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ze},sheen:{value:0},sheenColor:{value:new Ke(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ze},transmissionSamplerSize:{value:new re},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ze},attenuationDistance:{value:0},attenuationColor:{value:new Ke(0)},specularColor:{value:new Ke(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ze},anisotropyVector:{value:new re},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ze}}]),vertexShader:nt.meshphysical_vert,fragmentShader:nt.meshphysical_frag};const jr={r:0,b:0,g:0},gg=new _t,ju=new Ze;ju.set(-1,0,0,0,1,0,0,0,1);function xg(s,e,t,n,i,r){const a=new Ke(0);let o=i===!0?0:1,c,l,u=null,d=0,h=null,f=new WeakMap,p=null;function g(E){let w=E.isScene===!0?E.background:null;if(w&&w.isTexture){const v=w.mapping;(v===xi||v===Ui||v===ta||v===na)&&E.backgroundBlurriness>0&&w.isPMREMTexture===!1?w=m(E):w=e.get(w)}return w}function m(E){const w=E.background;let v=f.get(E);v===void 0&&(v={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){v.texture.removeEventListener("dispose",v.onTextureDispose),v.texture=null,v.renderTarget.dispose(),v.renderTarget=null}},f.set(E,v));const S=E.backgroundBlurriness;if(v.texture!==w||v.version!==w.pmremVersion||v.blurriness!==S){const L=w.image;if(!(L&&(w.isCubeTexture===!0?L.length===6&&L.includes(void 0)===!1:L.height>0)))return null;p===null&&(p=new pg(s)),v.renderTarget=p.fromTexture(w,S,v.renderTarget),v.texture!==w&&(v.texture!==null&&v.texture.removeEventListener("dispose",v.onTextureDispose),w.addEventListener("dispose",v.onTextureDispose),v.texture=w),v.version=w.pmremVersion,v.blurriness=S}return v.renderTarget.texture}function x(E){let w=!1;const v=g(E);v===null?y(a,o):v&&v.isColor&&(y(v,1),w=!0);const S=s.xr.getEnvironmentBlendMode();S==="additive"?t.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(s.autoClear||w)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function _(E,w){const v=g(w);v&&v.isCubeTexture?(l===void 0&&(l=new Se(new _i(1,1,1),new an({name:"BackgroundCubeMaterial",uniforms:ys(zn.backgroundCube.uniforms),vertexShader:zn.backgroundCube.vertexShader,fragmentShader:zn.backgroundCube.fragmentShader,side:jt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(S,L,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=v,l.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(gg.makeRotationFromEuler(w.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ju),l.material.toneMapped=ut.getTransfer(v.colorSpace)!==Mt,(u!==v||d!==v.version||h!==s.toneMapping)&&(l.material.needsUpdate=!0,u=v,d=v.version,h=s.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Se(new kn(2,2),new an({name:"BackgroundMaterial",uniforms:ys(zn.background.uniforms),vertexShader:zn.background.vertexShader,fragmentShader:zn.background.fragmentShader,side:Di,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.toneMapped=ut.getTransfer(v.colorSpace)!==Mt,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||d!==v.version||h!==s.toneMapping)&&(c.material.needsUpdate=!0,u=v,d=v.version,h=s.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null))}function y(E,w){E.getRGB(jr,Bu(s)),t.buffers.color.setClear(jr.r,jr.g,jr.b,w,r)}function M(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(E,w=1){a.set(E),o=w,y(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(E){o=E,y(a,o)},render:x,addToRenderList:_,dispose:M}}function vg(s,e){const t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=h(null);let r=i,a=!1;function o(D,O,I,U,P){let B=!1;const G=d(D,U,I,O);r!==G&&(r=G,l(r.object)),B=f(D,U,I,P),B&&p(D,U,I,P),P!==null&&e.update(P,s.ELEMENT_ARRAY_BUFFER),(B||a)&&(a=!1,M(D,O,I,U),P!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(P).buffer))}function c(){return s.createVertexArray()}function l(D){return s.bindVertexArray(D)}function u(D){return s.deleteVertexArray(D)}function d(D,O,I,U){const P=U.wireframe===!0;let B=n[O.id];B===void 0&&(B={},n[O.id]=B);const G=D.isInstancedMesh===!0?D.id:0;let q=B[G];q===void 0&&(q={},B[G]=q);let X=q[I.id];X===void 0&&(X={},q[I.id]=X);let ie=X[P];return ie===void 0&&(ie=h(c()),X[P]=ie),ie}function h(D){const O=[],I=[],U=[];for(let P=0;P<t;P++)O[P]=0,I[P]=0,U[P]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:I,attributeDivisors:U,object:D,attributes:{},index:null}}function f(D,O,I,U){const P=r.attributes,B=O.attributes;let G=0;const q=I.getAttributes();for(const X in q)if(q[X].location>=0){const ue=P[X];let W=B[X];if(W===void 0&&(X==="instanceMatrix"&&D.instanceMatrix&&(W=D.instanceMatrix),X==="instanceColor"&&D.instanceColor&&(W=D.instanceColor)),ue===void 0||ue.attribute!==W||W&&ue.data!==W.data)return!0;G++}return r.attributesNum!==G||r.index!==U}function p(D,O,I,U){const P={},B=O.attributes;let G=0;const q=I.getAttributes();for(const X in q)if(q[X].location>=0){let ue=B[X];ue===void 0&&(X==="instanceMatrix"&&D.instanceMatrix&&(ue=D.instanceMatrix),X==="instanceColor"&&D.instanceColor&&(ue=D.instanceColor));const W={};W.attribute=ue,ue&&ue.data&&(W.data=ue.data),P[X]=W,G++}r.attributes=P,r.attributesNum=G,r.index=U}function g(){const D=r.newAttributes;for(let O=0,I=D.length;O<I;O++)D[O]=0}function m(D){x(D,0)}function x(D,O){const I=r.newAttributes,U=r.enabledAttributes,P=r.attributeDivisors;I[D]=1,U[D]===0&&(s.enableVertexAttribArray(D),U[D]=1),P[D]!==O&&(s.vertexAttribDivisor(D,O),P[D]=O)}function _(){const D=r.newAttributes,O=r.enabledAttributes;for(let I=0,U=O.length;I<U;I++)O[I]!==D[I]&&(s.disableVertexAttribArray(I),O[I]=0)}function y(D,O,I,U,P,B,G){G===!0?s.vertexAttribIPointer(D,O,I,P,B):s.vertexAttribPointer(D,O,I,U,P,B)}function M(D,O,I,U){g();const P=U.attributes,B=I.getAttributes(),G=O.defaultAttributeValues;for(const q in B){const X=B[q];if(X.location>=0){let ie=P[q];if(ie===void 0&&(q==="instanceMatrix"&&D.instanceMatrix&&(ie=D.instanceMatrix),q==="instanceColor"&&D.instanceColor&&(ie=D.instanceColor)),ie!==void 0){const ue=ie.normalized,W=ie.itemSize,he=e.get(ie);if(he===void 0)continue;const K=he.buffer,be=he.type,Ne=he.bytesPerElement,Ge=be===s.INT||be===s.UNSIGNED_INT||ie.gpuType===Cl;if(ie.isInterleavedBufferAttribute){const Ee=ie.data,He=Ee.isInterleavedBuffer===!0?Ee.stride:Ee.itemSize,At=ie.offset;if(Ee.isInstancedInterleavedBuffer||Ee.isInstancedBufferAttribute){for(let Ve=0;Ve<X.locationSize;Ve++)x(X.location+Ve,Ee.meshPerAttribute);D.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=Ee.meshPerAttribute*Ee.count)}else for(let Ve=0;Ve<X.locationSize;Ve++)m(X.location+Ve);s.bindBuffer(s.ARRAY_BUFFER,K);for(let Ve=0;Ve<X.locationSize;Ve++)y(X.location+Ve,W/X.locationSize,be,ue,He*Ne,(At+W/X.locationSize*Ve)*Ne,Ge)}else{if(ie.isInstancedBufferAttribute){for(let Ee=0;Ee<X.locationSize;Ee++)x(X.location+Ee,ie.meshPerAttribute);D.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let Ee=0;Ee<X.locationSize;Ee++)m(X.location+Ee);s.bindBuffer(s.ARRAY_BUFFER,K);for(let Ee=0;Ee<X.locationSize;Ee++)y(X.location+Ee,W/X.locationSize,be,ue,W*Ne,W/X.locationSize*Ee*Ne,Ge)}}else if(G!==void 0){const ue=G[q];if(ue!==void 0)switch(ue.length){case 2:s.vertexAttrib2fv(X.location,ue);break;case 3:s.vertexAttrib3fv(X.location,ue);break;case 4:s.vertexAttrib4fv(X.location,ue);break;default:s.vertexAttrib1fv(X.location,ue)}}}}_()}function E(){L();for(const D in n){const O=n[D];for(const I in O){const U=O[I];for(const P in U){const B=U[P];for(const G in B)u(B[G].object),delete B[G];delete U[P]}}delete n[D]}}function w(D){if(n[D.id]===void 0)return;const O=n[D.id];for(const I in O){const U=O[I];for(const P in U){const B=U[P];for(const G in B)u(B[G].object),delete B[G];delete U[P]}}delete n[D.id]}function v(D){for(const O in n){const I=n[O];for(const U in I){const P=I[U];if(P[D.id]===void 0)continue;const B=P[D.id];for(const G in B)u(B[G].object),delete B[G];delete P[D.id]}}}function S(D){for(const O in n){const I=n[O],U=D.isInstancedMesh===!0?D.id:0,P=I[U];if(P!==void 0){for(const B in P){const G=P[B];for(const q in G)u(G[q].object),delete G[q];delete P[B]}delete I[U],Object.keys(I).length===0&&delete n[O]}}}function L(){C(),a=!0,r!==i&&(r=i,l(r.object))}function C(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:L,resetDefaultState:C,dispose:E,releaseStatesOfGeometry:w,releaseStatesOfObject:S,releaseStatesOfProgram:v,initAttributes:g,enableAttribute:m,disableUnusedAttributes:_}}function _g(s,e,t){let n;function i(c){n=c}function r(c,l){s.drawArrays(n,c,l),t.update(l,n,1)}function a(c,l,u){u!==0&&(s.drawArraysInstanced(n,c,l,u),t.update(l,n,u))}function o(c,l,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,u);let h=0;for(let f=0;f<u;f++)h+=l[f];t.update(h,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Mg(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const v=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(v){return!(v!==On&&n.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(v){const S=v===on&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(v!==fn&&v!==pn&&!S&&n.convert(v)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function c(v){if(v==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const u=c(l);u!==l&&($e("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);const d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),h=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&$e("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&$e("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),x=s.getParameter(s.MAX_VERTEX_ATTRIBS),_=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),y=s.getParameter(s.MAX_VARYING_VECTORS),M=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),E=s.getParameter(s.MAX_SAMPLES),w=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:g,maxCubemapSize:m,maxAttributes:x,maxVertexUniforms:_,maxVaryings:y,maxFragmentUniforms:M,maxSamples:E,samples:w}}function yg(s){const e=this;let t=null,n=0,i=!1,r=!1;const a=new fi,o=new Ze,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){const f=d.length!==0||h||n!==0||i;return i=h,n=d.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){t=u(d,h,0)},this.setState=function(d,h,f){const p=d.clippingPlanes,g=d.clipIntersection,m=d.clipShadows,x=s.get(d);if(!i||p===null||p.length===0||r&&!m)r?u(null):l();else{const _=r?0:n,y=_*4;let M=x.clippingState||null;c.value=M,M=u(p,h,y,f);for(let E=0;E!==y;++E)M[E]=t[E];x.clippingState=M,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(d,h,f,p){const g=d!==null?d.length:0;let m=null;if(g!==0){if(m=c.value,p!==!0||m===null){const x=f+g*4,_=h.matrixWorldInverse;o.getNormalMatrix(_),(m===null||m.length<x)&&(m=new Float32Array(x));for(let y=0,M=f;y!==g;++y,M+=4)a.copy(d[y]).applyMatrix4(_,o),a.normal.toArray(m,M),m[M+3]=a.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,m}}const dh=256,Sg=3,bg=20,Yu=256,$u=16,wg=3,Eg=new k,Tg=new Ke;class ki{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new qu(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,i=100,r={}){const{size:a=256,position:o=Eg}=r,c=this._renderer;this._setSize(a);const l=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);const d=c.autoClear,h=c.autoClearColor,f=c.autoClearDepth,p=c.autoClearStencil,g=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,g===null&&(e.background=c.getClearColor(Tg));const m=new Yl(n,i,u);return m.position.copy(o),m.update(c,e),c.autoClear=d,c.autoClearColor=h,c.autoClearDepth=f,c.autoClearStencil=p,e.background=g,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(dh,dl(e))}_fromTexture(e,t){e.mapping===xi||e.mapping===Ui?this._setSize(e.image.length===0?dh:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);const n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){const e=this._cubeSize,t=Ea(e,!1,!1),n=Math.log2(e)-Sg;for(let i=0;i<=n;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){const t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Ea(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Ag(),this._integrationMaterial=Rg());const t=this._cubeSize,n=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/$u);for(let a=0;a<=n;a++){const o=ki.lodToRoughness(a,n);if(a>n-wg)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{const c=o>0?Math.log2(t)+.5*Math.log2(6/(Yu*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=c,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Cg());const n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),i.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}}function Ag(){return Ts("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Yu}u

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
	`)}function Rg(){return Ts("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:$u}},`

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
	`)}function Cg(){return Ts("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${bg}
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
	`)}function Pg(s){let e=new WeakMap,t=new WeakMap,n=null;function i(h,f=!1){return h==null?null:f?a(h):r(h)}function r(h){if(h&&h.isTexture){const f=h.mapping;if(f===ta||f===na)if(e.has(h)){const p=e.get(h).texture;return o(p,h.mapping)}else{const p=h.image;if(p&&p.height>0){const g=new $l(p.height);return g.fromEquirectangularTexture(s,h),e.set(h,g),h.addEventListener("dispose",l),o(g.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){const f=h.mapping,p=f===ta||f===na,g=f===xi||f===Ui;if(p||g){let m=t.get(h);const x=m!==void 0?m.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==x)return n===null&&(n=new ki(s)),m=p?n.fromEquirectangular(h,m):n.fromCubemap(h,m),m.texture.pmremVersion=h.pmremVersion,t.set(h,m),m.texture;if(m!==void 0)return m.texture;{const _=h.image;return p&&_&&_.height>0||g&&_&&c(_)?(n===null&&(n=new ki(s)),m=p?n.fromEquirectangular(h):n.fromCubemap(h),m.texture.pmremVersion=h.pmremVersion,t.set(h,m),h.addEventListener("dispose",u),m.texture):null}}}return h}function o(h,f){return f===ta?h.mapping=xi:f===na&&(h.mapping=Ui),h}function c(h){let f=0;const p=6;for(let g=0;g<p;g++)h[g]!==void 0&&f++;return f===p}function l(h){const f=h.target;f.removeEventListener("dispose",l);const p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function u(h){const f=h.target;f.removeEventListener("dispose",u);const p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function d(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:d}}function Ng(s){const e={};function t(n){if(e[n]!==void 0)return e[n];const i=s.getExtension(n);return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const i=t(n);return i===null&&Qn("WebGLRenderer: "+n+" extension not supported."),i}}}function Lg(s,e,t,n){const i={},r=new WeakMap,a=new FinalizationRegistry(p=>delete i[p]);function o(p){c(p.target)}function c(p){p.index!==null&&e.remove(p.index);for(const m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete i[p.id],a.unregister(p);const g=r.get(p);g&&(e.remove(g),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function l(p,g){return i[g.id]!==void 0||(g.addEventListener("dispose",o),i[g.id]=new WeakRef(g),a.register(g,g.id,g),t.memory.geometries++),g}function u(p){const g=p.attributes;for(const m in g)e.update(g[m],s.ARRAY_BUFFER)}function d(p){const g=p.index,m=p.attributes.position;let x=0;if(m===void 0)return;const _=g!==null?g.count:m.count-1,y=m.count>=65535?Tu:Eu,M=new y(Math.ceil(_/3)*6,1),E=M.array;if(g!==null){const v=g.array;x=g.version;for(let S=0,L=0;S<_;S+=3){const C=v[S+0],D=v[S+1],O=v[S+2];E[L++]=C,E[L++]=D,E[L++]=D,E[L++]=O,E[L++]=O,E[L++]=C}}else{x=m.version;for(let v=0,S=0;v<_;v+=3){const L=v+0,C=v+1,D=v+2;E[S++]=L,E[S++]=C,E[S++]=C,E[S++]=D,E[S++]=D,E[S++]=L}}M.version=x;const w=r.get(p);w&&e.remove(w),r.set(p,M)}function h(p){const g=r.get(p);if(g){const m=p.index;m!==null&&g.version<m.version&&d(p)}else d(p);return r.get(p)}function f(){for(const p in i){const g=i[p].deref();g!==void 0&&c(g)}}return{get:l,update:u,getWireframeAttribute:h,dispose:f}}function Ig(s,e,t){let n;function i(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,h){s.drawElements(n,h,r,d*a),t.update(h,n,1)}function l(d,h,f){f!==0&&(s.drawElementsInstanced(n,h,r,d*a,f),t.update(h,n,f))}function u(d,h,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,d,0,f);let g=0;for(let m=0;m<f;m++)g+=h[m];t.update(g,n,1)}this.setMode=i,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Dg(s){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case s.TRIANGLES:t.triangles+=o*(r/3);break;case s.LINES:t.lines+=o*(r/2);break;case s.LINE_STRIP:t.lines+=o*(r-1);break;case s.LINE_LOOP:t.lines+=o*r;break;case s.POINTS:t.points+=o*r;break;default:mt("WebGLInfo: Unknown draw mode:",a);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function Ug(s,e,t){const n=new WeakMap,i=new Pt;function r(a,o,c){const l=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u!==void 0?u.length:0;let h=n.get(o);if(h===void 0||h.count!==d){let L=function(){v.dispose(),n.delete(o),o.removeEventListener("dispose",L)};h!==void 0&&h.texture.dispose();const f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],x=o.morphAttributes.normal||[],_=o.morphAttributes.color||[];let y=0;f===!0&&(y=1),p===!0&&(y=2),g===!0&&(y=3);let M=o.attributes.position.count*y,E=1;M>e.maxTextureSize&&(E=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);const w=new Float32Array(M*E*4*d),v=new Su(w,M,E,d);v.type=pn,v.needsUpdate=!0;const S=y*4;for(let C=0;C<d;C++){const D=m[C],O=x[C],I=_[C],U=M*E*4*C;for(let P=0;P<D.count;P++){const B=P*S;f===!0&&(i.fromBufferAttribute(D,P),w[U+B+0]=i.x,w[U+B+1]=i.y,w[U+B+2]=i.z,w[U+B+3]=0),p===!0&&(i.fromBufferAttribute(O,P),w[U+B+4]=i.x,w[U+B+5]=i.y,w[U+B+6]=i.z,w[U+B+7]=0),g===!0&&(i.fromBufferAttribute(I,P),w[U+B+8]=i.x,w[U+B+9]=i.y,w[U+B+10]=i.z,w[U+B+11]=I.itemSize===4?i.w:1)}}h={count:d,texture:v,size:new re(M,E)},n.set(o,h),o.addEventListener("dispose",L)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(s,"morphTexture",a.morphTexture,t);else{let f=0;for(let g=0;g<l.length;g++)f+=l[g];const p=o.morphTargetsRelative?1:1-f;c.getUniforms().setValue(s,"morphTargetBaseInfluence",p),c.getUniforms().setValue(s,"morphTargetInfluences",l)}c.getUniforms().setValue(s,"morphTargetsTexture",h.texture,t),c.getUniforms().setValue(s,"morphTargetsTextureSize",h.size)}return{update:r}}function Fg(s,e,t,n,i){let r=new WeakMap;function a(l){const u=i.render.frame,d=l.geometry,h=e.get(l,d);if(r.get(h)!==u&&(e.update(h),r.set(h,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(t.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,s.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){const f=l.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return h}function o(){r=new WeakMap}function c(l){const u=l.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}const zg={[bl]:"LINEAR_TONE_MAPPING",[wl]:"REINHARD_TONE_MAPPING",[El]:"CINEON_TONE_MAPPING",[Es]:"ACES_FILMIC_TONE_MAPPING",[Al]:"AGX_TONE_MAPPING",[Rl]:"NEUTRAL_TONE_MAPPING",[Tl]:"CUSTOM_TONE_MAPPING"};function kg(s,e,t,n,i,r){const a=new ln(e,t,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let o=null,c=null,l=null;const u=new Tt;u.setAttribute("position",new rt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new rt([0,2,0,0,2,0],2));const d=new Gu({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),h=new Se(u,d),f=new Ia(-1,1,1,-1,0,1);let p=null,g=null,m=!1,x,_=null,y=[],M=!1,E=performance.now();this.setSize=function(w,v){a.setSize(w,v),o!==null&&o.setSize(w,v),c!==null&&c.setSize(w,v);for(let S=0;S<y.length;S++){const L=y[S];L.setSize&&L.setSize(w,v)}},this.setEffects=function(w){y=w,M=y.length>0&&y[0].isRenderPass===!0;const v=a.width,S=a.height;y.length>0&&o===null&&(o=new ln(v,S,{type:on,depthBuffer:!1,stencilBuffer:!1}),c=new ln(v,S,{type:on,depthBuffer:!1,stencilBuffer:!1}));const L=i===!0&&y.some(C=>C.needsDepthTexture===!0);L!==(a.depthTexture!==null)&&(L===!0&&l===null&&(l=new _s(v,S),r===!0&&(l.format=Yn,l.type=xs)),a.dispose(),a.depthTexture=L?l:null,a.resolveDepthBuffer=L,a.storeMultisampledDepthBuffer=L);for(let C=0;C<y.length;C++){const D=y[C];D.setSize&&D.setSize(v,S),L&&D.needsDepthTexture===!0&&D.setDepthTexture&&D.setDepthTexture(l)}},this.begin=function(w,v){if(m||w.toneMapping===ei&&y.length===0)return!1;if(_=v,v!==null){const S=v.width,L=v.height;(a.width!==S||a.height!==L)&&this.setSize(S,L)}return M===!1&&w.setRenderTarget(a),x=w.toneMapping,w.toneMapping=ei,!0},this.hasRenderPass=function(){return M},this.end=function(w){w.toneMapping=x,m=!0;const v=performance.now(),S=(v-E)/1e3;E=v;let L=a,C=o;for(let D=0;D<y.length;D++){const O=y[D];O.enabled!==!1&&(O.render(w,C,L,S),O.needsSwap!==!1&&(L=C,C=C===o?c:o))}if(p!==w.outputColorSpace||g!==w.toneMapping){p=w.outputColorSpace,g=w.toneMapping,d.defines={},ut.getTransfer(p)===Mt&&(d.defines.SRGB_TRANSFER="");const D=zg[g];D&&(d.defines[D]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=L.texture,w.setRenderTarget(_),w.render(h,f),_=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}const Ku=new Qt,Zu=new _s(1,1),Ju=new Nu(1),Qu=new Su,ed=new Mf,td=new Pu,fh=[],ph=[],mh=new Float32Array(16),gh=new Float32Array(9),xh=new Float32Array(4);function As(s,e,t){const n=s[0];if(n<=0||n>0)return s;const i=e*t;let r=fh[i];if(r===void 0&&(r=new Float32Array(i),fh[i]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,s[a].toArray(r,o)}return r}function Vt(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function Wt(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function Da(s,e){let t=ph[e];t===void 0&&(t=new Int32Array(e),ph[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function Og(s,e){const t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function Bg(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Vt(t,e))return;s.uniform2fv(this.addr,e),Wt(t,e)}}function Gg(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Vt(t,e))return;s.uniform3fv(this.addr,e),Wt(t,e)}}function Hg(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Vt(t,e))return;s.uniform4fv(this.addr,e),Wt(t,e)}}function Vg(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(Vt(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),Wt(t,e)}else{if(Vt(t,n))return;xh.set(n),s.uniformMatrix2fv(this.addr,!1,xh),Wt(t,n)}}function Wg(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(Vt(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),Wt(t,e)}else{if(Vt(t,n))return;gh.set(n),s.uniformMatrix3fv(this.addr,!1,gh),Wt(t,n)}}function Xg(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(Vt(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),Wt(t,e)}else{if(Vt(t,n))return;mh.set(n),s.uniformMatrix4fv(this.addr,!1,mh),Wt(t,n)}}function qg(s,e){const t=this.cache;e=Number(e),t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function jg(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Vt(t,e))return;s.uniform2iv(this.addr,e),Wt(t,e)}}function Yg(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Vt(t,e))return;s.uniform3iv(this.addr,e),Wt(t,e)}}function $g(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Vt(t,e))return;s.uniform4iv(this.addr,e),Wt(t,e)}}function Kg(s,e){const t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function Zg(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Vt(t,e))return;s.uniform2uiv(this.addr,e),Wt(t,e)}}function Jg(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Vt(t,e))return;s.uniform3uiv(this.addr,e),Wt(t,e)}}function Qg(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Vt(t,e))return;s.uniform4uiv(this.addr,e),Wt(t,e)}}function Ua(s){return s.version===0&&(s.compareFunction=xu,s.needsUpdate=!0),s}function ex(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=Ua(Zu):r=Ku,t.setTexture2D(e||r,i)}function tx(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||ed,i)}function nx(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Ua(Ju):r=td,t.setTextureCube(e||r,i)}function ix(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||Qu,i)}function sx(s){switch(s){case 5126:return Og;case 35664:return Bg;case 35665:return Gg;case 35666:return Hg;case 35674:return Vg;case 35675:return Wg;case 35676:return Xg;case 5124:case 35670:return qg;case 35667:case 35671:return jg;case 35668:case 35672:return Yg;case 35669:case 35673:return $g;case 5125:return Kg;case 36294:return Zg;case 36295:return Jg;case 36296:return Qg;case 35678:case 36198:case 36298:case 36306:case 35682:return ex;case 35679:case 36299:case 36307:return tx;case 35680:case 36300:case 36308:case 36293:return nx;case 36289:case 36303:case 36311:case 36292:return ix}}function rx(s,e){s.uniform1fv(this.addr,e)}function ax(s,e){const t=As(e,this.size,2);s.uniform2fv(this.addr,t)}function ox(s,e){const t=As(e,this.size,3);s.uniform3fv(this.addr,t)}function lx(s,e){const t=As(e,this.size,4);s.uniform4fv(this.addr,t)}function cx(s,e){const t=As(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function hx(s,e){const t=As(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function ux(s,e){const t=As(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function dx(s,e){s.uniform1iv(this.addr,e)}function fx(s,e){s.uniform2iv(this.addr,e)}function px(s,e){s.uniform3iv(this.addr,e)}function mx(s,e){s.uniform4iv(this.addr,e)}function gx(s,e){s.uniform1uiv(this.addr,e)}function xx(s,e){s.uniform2uiv(this.addr,e)}function vx(s,e){s.uniform3uiv(this.addr,e)}function _x(s,e){s.uniform4uiv(this.addr,e)}function Mx(s,e,t){const n=this.cache,i=e.length,r=Da(t,i);Vt(n,r)||(s.uniform1iv(this.addr,r),Wt(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=Ua(Zu):a=Ku;for(let o=0;o!==i;++o)t.setTexture2D(e[o]||a,r[o])}function yx(s,e,t){const n=this.cache,i=e.length,r=Da(t,i);Vt(n,r)||(s.uniform1iv(this.addr,r),Wt(n,r));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||ed,r[a])}function Sx(s,e,t){const n=this.cache,i=e.length,r=Da(t,i);Vt(n,r)||(s.uniform1iv(this.addr,r),Wt(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=Ua(Ju):a=td;for(let o=0;o!==i;++o)t.setTextureCube(e[o]||a,r[o])}function bx(s,e,t){const n=this.cache,i=e.length,r=Da(t,i);Vt(n,r)||(s.uniform1iv(this.addr,r),Wt(n,r));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||Qu,r[a])}function wx(s){switch(s){case 5126:return rx;case 35664:return ax;case 35665:return ox;case 35666:return lx;case 35674:return cx;case 35675:return hx;case 35676:return ux;case 5124:case 35670:return dx;case 35667:case 35671:return fx;case 35668:case 35672:return px;case 35669:case 35673:return mx;case 5125:return gx;case 36294:return xx;case 36295:return vx;case 36296:return _x;case 35678:case 36198:case 36298:case 36306:case 35682:return Mx;case 35679:case 36299:case 36307:return yx;case 35680:case 36300:case 36308:case 36293:return Sx;case 36289:case 36303:case 36311:case 36292:return bx}}class Ex{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=sx(t.type)}}class Tx{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=wx(t.type)}}class Ax{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(e,t[o.id],n)}}}const _o=/(\w+)(\])?(\[|\.)?/g;function vh(s,e){s.seq.push(e),s.map[e.id]=e}function Rx(s,e,t){const n=s.name,i=n.length;for(_o.lastIndex=0;;){const r=_o.exec(n),a=_o.lastIndex;let o=r[1];const c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===i){vh(t,l===void 0?new Ex(o,s,e):new Tx(o,s,e));break}else{let d=t.map[o];d===void 0&&(d=new Ax(o),vh(t,d)),t=d}}}class oa{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);Rx(o,c,this)}const i=[],r=[];for(const a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(e,t,n,i){const r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,a=t.length;r!==a;++r){const o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,r=e.length;i!==r;++i){const a=e[i];a.id in t&&n.push(a)}return n}}function _h(s,e,t){const n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}const Cx=37297;let Px=0;function Nx(s,e){const t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const Mh=new Ze;function Lx(s){ut._getMatrix(Mh,ut.workingColorSpace,s);const e=`mat3( ${Mh.elements.map(t=>t.toFixed(4))} )`;switch(ut.getTransfer(s)){case _a:return[e,"LinearTransferOETF"];case Mt:return[e,"sRGBTransferOETF"];default:return $e("WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function yh(s,e,t){const n=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Nx(s.getShaderSource(e),o)}else return r}function Ix(s,e){const t=Lx(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const Dx={[bl]:"Linear",[wl]:"Reinhard",[El]:"Cineon",[Es]:"ACESFilmic",[Al]:"AgX",[Rl]:"Neutral",[Tl]:"Custom"};function Ux(s,e){const t=Dx[e];return t===void 0?($e("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Yr=new k;function Fx(){ut.getLuminanceCoefficients(Yr);const s=Yr.x.toFixed(4),e=Yr.y.toFixed(4),t=Yr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function zx(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(js).join(`
`)}function kx(s){const e=[];for(const t in s){const n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Ox(s,e){const t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(e,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:s.getAttribLocation(e,a),locationSize:o}}return t}function js(s){return s!==""}function Sh(s,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function bh(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Bx=/^[ \t]*#include +<([\w\d./]+)>/gm;function xl(s){return s.replace(Bx,Gx)}function Gx(s,e){const t=nt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return xl(t)}const Hx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function wh(s){return s.replace(Hx,Vx)}function Vx(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function Eh(s){let e=`precision ${s.precision} float;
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
#define LOW_PRECISION`),e}const Wx={[$s]:"SHADOWMAP_TYPE_PCF",[Ws]:"SHADOWMAP_TYPE_VSM"};function Xx(s){return Wx[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const qx={[Ui]:"ENVMAP_MODE_REFRACTION"};function jx(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":qx[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Yx={[Sl]:"ENVMAP_BLENDING_MULTIPLY",[Jd]:"ENVMAP_BLENDING_MIX",[Qd]:"ENVMAP_BLENDING_ADD"};function $x(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":Yx[s.combine]||"ENVMAP_BLENDING_NONE"}function Kx(s,e,t,n){const i=s.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const c=Xx(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=jx(t),d=$x(t),h=zx(t),f=kx(r),p=i.createProgram();let g,m,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(js).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(js).join(`
`),m.length>0&&(m+=`
`)):(g=[Eh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(js).join(`
`),m=[Eh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ei?"#define TONE_MAPPING":"",t.toneMapping!==ei?nt.tonemapping_pars_fragment:"",t.toneMapping!==ei?Ux("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",nt.colorspace_pars_fragment,Ix("linearToOutputTexel",t.outputColorSpace),Fx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(js).join(`
`)),a=xl(a),a=Sh(a,t),a=bh(a,t),o=xl(o),o=Sh(o,t),o=bh(o,t),a=wh(a),o=wh(o),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,g=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",t.glslVersion===Mc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Mc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const _=x+g+a,y=x+m+o,M=_h(i,i.VERTEX_SHADER,_),E=_h(i,i.FRAGMENT_SHADER,y);i.attachShader(p,M),i.attachShader(p,E),t.index0AttributeName!==void 0?i.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function w(C){if(s.debug.checkShaderErrors){const D=i.getProgramInfoLog(p)||"",O=i.getShaderInfoLog(M)||"",I=i.getShaderInfoLog(E)||"",U=D.trim(),P=O.trim(),B=I.trim();let G=!0,q=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(G=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,M,E);else{const X=yh(i,M,"vertex"),ie=yh(i,E,"fragment");mt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+U+`
`+X+`
`+ie)}else U!==""?$e("WebGLProgram: Program Info Log:",U):(P===""||B==="")&&(q=!1);q&&(C.diagnostics={runnable:G,programLog:U,vertexShader:{log:P,prefix:g},fragmentShader:{log:B,prefix:m}})}i.deleteShader(M),i.deleteShader(E),v=new oa(i,p),S=Ox(i,p)}let v;this.getUniforms=function(){return v===void 0&&w(this),v};let S;this.getAttributes=function(){return S===void 0&&w(this),S};let L=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=i.getProgramParameter(p,Cx)),L},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Px++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=E,this}let Zx=0;class Jx{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){const i=this._getShaderCacheForMaterial(e);return i.has(t)===!1&&(i.add(t),t.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Qx(e),t.set(e,n)),n}}class Qx{constructor(e){this.id=Zx++,this.code=e,this.usedTimes=0}}function ev(s){return s===Fi||s===ma||s===ga}function tv(s,e,t,n,i,r){const a=new bu,o=new Jx,c=new Set,l=[],u=new Map,d=n.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(v){return c.add(v),v===0?"uv":`uv${v}`}function p(v,S,L,C,D,O){const I=C.fog,U=D.geometry,P=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?C.environment:null,B=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,G=e.get(v.envMap||P,B),q=h[v.type];let X=n.precision;v.precision!==null&&(X=n.getMaxPrecision(v.precision),X!==v.precision&&$e("WebGLProgram.getParameters:",v.precision,"not supported, using",X,"instead."));const ie=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,ue=ie!==void 0?ie.length:0;let W=0;U.morphAttributes.position!==void 0&&(W=1),U.morphAttributes.normal!==void 0&&(W=2),U.morphAttributes.color!==void 0&&(W=3);let he,K,be,Ne;if(q){const Ae=zn[q];he=Ae.vertexShader,K=Ae.fragmentShader}else{he=v.vertexShader,K=v.fragmentShader;const Ae=o.getVertexShaderStage(v),tt=o.getFragmentShaderStage(v);o.update(v,Ae,tt),be=Ae.id,Ne=tt.id}const Ge=s.getRenderTarget(),Ee=s.state.buffers.depth.getReversed(),He=D.isInstancedMesh===!0,At=D.isBatchedMesh===!0,Ve=!!v.map,it=!!v.matcap,dt=!!G,ae=dt&&G.isPMREMTexture===!0,ge=!!v.aoMap,fe=!!v.lightMap,Pe=!!v.bumpMap&&v.wireframe===!1,ye=!!v.normalMap,Je=!!v.displacementMap,ke=!!v.emissiveMap,at=!!v.metalnessMap,ct=!!v.roughnessMap,gt=v.anisotropy>0,V=v.clearcoat>0,zt=v.diffuseRoughness>0,ot=v.dispersion>0,St=v.retroreflectivity>0,pe=v.iridescence>0,Lt=v.sheen>0,We=v.transmission>0,Ye=gt&&!!v.anisotropyMap,N=V&&!!v.clearcoatMap,T=V&&!!v.clearcoatNormalMap,j=V&&!!v.clearcoatRoughnessMap,oe=zt&&!!v.diffuseRoughnessMap,se=pe&&!!v.iridescenceMap,me=pe&&!!v.iridescenceThicknessMap,ve=Lt&&!!v.sheenColorMap,te=Lt&&!!v.sheenRoughnessMap,ne=!!v.specularMap,xe=!!v.specularColorMap,Ie=!!v.specularIntensityMap,F=We&&!!v.transmissionMap,ee=We&&!!v.thicknessMap,le=!!v.gradientMap,de=!!v.alphaMap,we=v.alphaTest>0,Te=!!v.alphaHash,Xe=!!v.extensions;let ce=ei;v.toneMapped&&(Ge===null||Ge.isXRRenderTarget===!0)&&(ce=s.toneMapping);const et=ae?G.isCompressedCubeTexture?G.image[0].mipmaps:G.mipmaps:null,ze={shaderID:q,shaderType:v.type,shaderName:v.name,vertexShader:he,fragmentShader:K,defines:v.defines,customVertexShaderID:be,customFragmentShaderID:Ne,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:X,batching:At,batchingColor:At&&D._colorsTexture!==null,instancing:He,instancingColor:He&&D.instanceColor!==null,instancingMorph:He&&D.morphTexture!==null,outputColorSpace:Ge===null?s.outputColorSpace:Ge.isXRRenderTarget===!0?Ge.texture.colorSpace:ut.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:Ve,matcap:it,envMap:dt,envMapMode:dt&&G.mapping,envMapPMREM:ae,envMapMaxLod:ae?et.length-1:null,envMapSize:ae?et[0].width:null,aoMap:ge,lightMap:fe,bumpMap:Pe,normalMap:ye,displacementMap:Je,emissiveMap:ke,normalMapObjectSpace:ye&&v.normalMapType===nf,normalMapTangentSpace:ye&&v.normalMapType===xa,packedNormalMap:ye&&v.normalMapType===xa&&ev(v.normalMap.format),metalnessMap:at,roughnessMap:ct,anisotropy:gt,anisotropyMap:Ye,clearcoat:V,clearcoatMap:N,clearcoatNormalMap:T,clearcoatRoughnessMap:j,diffuseRoughness:zt,diffuseRoughnessMap:oe,dispersion:ot,retroreflection:St,iridescence:pe,iridescenceMap:se,iridescenceThicknessMap:me,sheen:Lt,sheenColorMap:ve,sheenRoughnessMap:te,specularMap:ne,specularColorMap:xe,specularIntensityMap:Ie,transmission:We,transmissionMap:F,thicknessMap:ee,gradientMap:le,opaque:v.transparent===!1&&v.blending===Ni&&v.alphaToCoverage===!1,alphaMap:de,alphaTest:we,alphaHash:Te,combine:v.combine,mapUv:Ve&&f(v.map.channel),aoMapUv:ge&&f(v.aoMap.channel),lightMapUv:fe&&f(v.lightMap.channel),bumpMapUv:Pe&&f(v.bumpMap.channel),normalMapUv:ye&&f(v.normalMap.channel),displacementMapUv:Je&&f(v.displacementMap.channel),emissiveMapUv:ke&&f(v.emissiveMap.channel),metalnessMapUv:at&&f(v.metalnessMap.channel),roughnessMapUv:ct&&f(v.roughnessMap.channel),anisotropyMapUv:Ye&&f(v.anisotropyMap.channel),clearcoatMapUv:N&&f(v.clearcoatMap.channel),clearcoatNormalMapUv:T&&f(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:j&&f(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:oe&&f(v.diffuseRoughnessMap.channel),iridescenceMapUv:se&&f(v.iridescenceMap.channel),iridescenceThicknessMapUv:me&&f(v.iridescenceThicknessMap.channel),sheenColorMapUv:ve&&f(v.sheenColorMap.channel),sheenRoughnessMapUv:te&&f(v.sheenRoughnessMap.channel),specularMapUv:ne&&f(v.specularMap.channel),specularColorMapUv:xe&&f(v.specularColorMap.channel),specularIntensityMapUv:Ie&&f(v.specularIntensityMap.channel),transmissionMapUv:F&&f(v.transmissionMap.channel),thicknessMapUv:ee&&f(v.thicknessMap.channel),alphaMapUv:de&&f(v.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(ye||gt),vertexNormals:!!U.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!U.attributes.uv&&(Ve||de),fog:!!I,useFog:v.fog===!0,fogExp2:!!I&&I.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||U.attributes.normal===void 0&&ye===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:Ee,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:ue,morphTextureStride:W,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:O.filter(Ae=>Ae.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:s.shadowMap.enabled&&L.length>0,shadowMapType:s.shadowMap.type,toneMapping:ce,decodeVideoTexture:Ve&&v.map.isVideoTexture===!0&&ut.getTransfer(v.map.colorSpace)===Mt,decodeVideoTextureEmissive:ke&&v.emissiveMap.isVideoTexture===!0&&ut.getTransfer(v.emissiveMap.colorSpace)===Mt,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Pn,flipSided:v.side===jt,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Xe&&v.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xe&&v.extensions.multiDraw===!0||At)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return ze.vertexUv1s=c.has(1),ze.vertexUv2s=c.has(2),ze.vertexUv3s=c.has(3),c.clear(),ze}function g(v){const S=[];if(v.shaderID?S.push(v.shaderID):(S.push(v.customVertexShaderID),S.push(v.customFragmentShaderID)),v.defines!==void 0)for(const L in v.defines)S.push(L),S.push(v.defines[L]);return v.isRawShaderMaterial===!1&&(m(S,v),x(S,v)),S.push(v.customProgramCacheKey),S.join()}function m(v,S){v.push(S.precision),v.push(S.outputColorSpace),v.push(S.envMapMode),v.push(S.envMapPMREM),v.push(S.envMapMaxLod),v.push(S.envMapSize),v.push(S.mapUv),v.push(S.alphaMapUv),v.push(S.lightMapUv),v.push(S.aoMapUv),v.push(S.bumpMapUv),v.push(S.normalMapUv),v.push(S.displacementMapUv),v.push(S.emissiveMapUv),v.push(S.metalnessMapUv),v.push(S.roughnessMapUv),v.push(S.anisotropyMapUv),v.push(S.clearcoatMapUv),v.push(S.clearcoatNormalMapUv),v.push(S.clearcoatRoughnessMapUv),v.push(S.diffuseRoughnessMapUv),v.push(S.iridescenceMapUv),v.push(S.iridescenceThicknessMapUv),v.push(S.sheenColorMapUv),v.push(S.sheenRoughnessMapUv),v.push(S.specularMapUv),v.push(S.specularColorMapUv),v.push(S.specularIntensityMapUv),v.push(S.transmissionMapUv),v.push(S.thicknessMapUv),v.push(S.combine),v.push(S.fogExp2),v.push(S.sizeAttenuation),v.push(S.morphTargetsCount),v.push(S.numSunLights),v.push(S.numDirLights),v.push(S.numPointLights),v.push(S.numSpotLights),v.push(S.numSpotLightMaps),v.push(S.numHemiLights),v.push(S.numRectAreaLights),v.push(S.numSunLightShadows),v.push(S.numDirLightShadows),v.push(S.numPointLightShadows),v.push(S.numSpotLightShadows),v.push(S.numSpotLightShadowsWithMaps),v.push(S.numLightProbeGrids),v.push(S.shadowMapType),v.push(S.toneMapping),v.push(S.numClippingPlanes),v.push(S.numClipIntersection),v.push(S.depthPacking)}function x(v,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function _(v){const S=h[v.type];let L;if(S){const C=zn[S];L=lr.clone(C.uniforms)}else L=v.uniforms;return L}function y(v,S){let L=u.get(S);return L!==void 0?++L.usedTimes:(L=new Kx(s,S,v,i),l.push(L),u.set(S,L)),L}function M(v){if(--v.usedTimes===0){const S=l.indexOf(v);l[S]=l[l.length-1],l.pop(),u.delete(v.cacheKey),v.destroy()}}function E(v){o.remove(v)}function w(){o.dispose()}return{getParameters:p,getProgramCacheKey:g,getUniforms:_,acquireProgram:y,releaseProgram:M,releaseShaderCache:E,programs:l,dispose:w}}function nv(){let s=new WeakMap;function e(a){return s.has(a)}function t(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,c){s.get(a)[o]=c}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function iv(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.materialVariant!==e.materialVariant?s.materialVariant-e.materialVariant:s.z!==e.z?s.z-e.z:s.id-e.id}function Th(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function Ah(){const s=[];let e=0;const t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function a(h){let f=0;return h.isInstancedMesh&&(f+=2),h.isSkinnedMesh&&(f+=1),f}function o(h,f,p,g,m,x){let _=s[e];return _===void 0?(_={id:h.id,object:h,geometry:f,material:p,materialVariant:a(h),groupOrder:g,renderOrder:h.renderOrder,z:m,group:x},s[e]=_):(_.id=h.id,_.object=h,_.geometry=f,_.material=p,_.materialVariant=a(h),_.groupOrder=g,_.renderOrder=h.renderOrder,_.z=m,_.group=x),e++,_}function c(h,f,p,g,m,x,_){_.reversedDepth===!0&&(m=-m);const y=o(h,f,p,g,m,x);p.transmission>0?n.push(y):p.transparent===!0?i.push(y):t.push(y)}function l(h,f,p,g,m,x){const _=o(h,f,p,g,m,x);p.transmission>0?n.unshift(_):p.transparent===!0?i.unshift(_):t.unshift(_)}function u(h,f){t.length>1&&t.sort(h||iv),n.length>1&&n.sort(f||Th),i.length>1&&i.sort(f||Th)}function d(){for(let h=e,f=s.length;h<f;h++){const p=s[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:c,unshift:l,finish:d,sort:u}}function sv(){let s=new WeakMap;function e(n,i){const r=s.get(n);let a;return r===void 0?(a=new Ah,s.set(n,[a])):i>=r.length?(a=new Ah,r.push(a)):a=r[i],a}function t(){s=new WeakMap}return{get:e,dispose:t}}function rv(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new k,color:new Ke};break;case"SpotLight":t={position:new k,direction:new k,color:new Ke,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new k,color:new Ke,distance:0,decay:0};break;case"HemisphereLight":t={direction:new k,skyColor:new Ke,groundColor:new Ke};break;case"RectAreaLight":t={color:new Ke,position:new k,halfWidth:new k,halfHeight:new k};break}return s[e.id]=t,t}}}function av(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new re};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new re};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new re,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}let ov=0;function lv(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function cv(s){const e=new rv,t=av(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new k,r=new _t,a=new _t;function o(l){let u=0,d=0,h=0,f=0,p=0,g=0,m=0,x=0,_=0,y=0,M=0,E=0,w=0,v=0,S=0,L=0;l.sort(lv);for(let D=0,O=l.length;D<O;D++){const I=l[D],U=I.color,P=I.intensity,B=I.distance;let G=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Fi?G=I.shadow.map.texture:G=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)u+=U.r*P,d+=U.g*P,h+=U.b*P;else if(I.isSunLight){const q=e.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){const X=I.shadow,ie=t.get(I);ie.shadowIntensity=X.intensity,ie.shadowBias=X.bias,ie.shadowNormalBias=X.normalBias,ie.shadowRadius=X.radius,ie.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),n.sunShadow[p]=ie,n.sunShadowMap[p]=G;const ue=X.getViewportCount();for(let W=0;W<ue;W++)n.sunShadowMatrix[g+W]=X.getMatrix(W),n.sunShadowCascade[g+W]=X._cascadeData[W];g+=ue,p++}n.sun[f]=q,f++}else if(I.isDirectionalLight){const q=e.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){const X=I.shadow,ie=t.get(I);ie.shadowIntensity=X.intensity,ie.shadowBias=X.bias,ie.shadowNormalBias=X.normalBias,ie.shadowRadius=X.radius,ie.shadowMapSize=X.mapSize,n.directionalShadow[m]=ie,n.directionalShadowMap[m]=G,n.directionalShadowMatrix[m]=I.shadow.matrix,E++}n.directional[m]=q,m++}else if(I.isSpotLight){const q=e.get(I);q.position.setFromMatrixPosition(I.matrixWorld),q.color.copy(U).multiplyScalar(P),q.distance=B,q.coneCos=Math.cos(I.angle),q.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),q.decay=I.decay,n.spot[_]=q;const X=I.shadow;if(I.map&&(n.spotLightMap[S]=I.map,S++,X.updateMatrices(I),I.castShadow&&L++),n.spotLightMatrix[_]=X.matrix,I.castShadow){const ie=t.get(I);ie.shadowIntensity=X.intensity,ie.shadowBias=X.bias,ie.shadowNormalBias=X.normalBias,ie.shadowRadius=X.radius,ie.shadowMapSize=X.mapSize,n.spotShadow[_]=ie,n.spotShadowMap[_]=G,v++}_++}else if(I.isRectAreaLight){const q=e.get(I);q.color.copy(U).multiplyScalar(P),q.halfWidth.set(I.width*.5,0,0),q.halfHeight.set(0,I.height*.5,0),n.rectArea[y]=q,y++}else if(I.isPointLight){const q=e.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),q.distance=I.distance,q.decay=I.decay,I.castShadow){const X=I.shadow,ie=t.get(I);ie.shadowIntensity=X.intensity,ie.shadowBias=X.bias,ie.shadowNormalBias=X.normalBias,ie.shadowRadius=X.radius,ie.shadowMapSize=X.mapSize,ie.shadowCameraNear=X.camera.near,ie.shadowCameraFar=X.camera.far,n.pointShadow[x]=ie,n.pointShadowMap[x]=G,n.pointShadowMatrix[x]=I.shadow.matrix,w++}n.point[x]=q,x++}else if(I.isHemisphereLight){const q=e.get(I);q.skyColor.copy(I.color).multiplyScalar(P),q.groundColor.copy(I.groundColor).multiplyScalar(P),n.hemi[M]=q,M++}}y>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Re.LTC_FLOAT_1,n.rectAreaLTC2=Re.LTC_FLOAT_2):(n.rectAreaLTC1=Re.LTC_HALF_1,n.rectAreaLTC2=Re.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=d,n.ambient[2]=h;const C=n.hash;(C.sunLength!==f||C.directionalLength!==m||C.pointLength!==x||C.spotLength!==_||C.rectAreaLength!==y||C.hemiLength!==M||C.numSunShadows!==p||C.numDirectionalShadows!==E||C.numPointShadows!==w||C.numSpotShadows!==v||C.numSpotMaps!==S)&&(n.sun.length=f,n.directional.length=m,n.spot.length=_,n.rectArea.length=y,n.point.length=x,n.hemi.length=M,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=g,n.sunShadowCascade.length=g,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=v,n.spotShadowMap.length=v,n.spotLightMatrix.length=v+S-L,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=L,C.sunLength=f,C.directionalLength=m,C.pointLength=x,C.spotLength=_,C.rectAreaLength=y,C.hemiLength=M,C.numSunShadows=p,C.numDirectionalShadows=E,C.numPointShadows=w,C.numSpotShadows=v,C.numSpotMaps=S,n.version=ov++)}function c(l,u){let d=0,h=0,f=0,p=0,g=0,m=0;const x=u.matrixWorldInverse;for(let _=0,y=l.length;_<y;_++){const M=l[_];if(M.isSunLight){const E=n.sun[d];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(x),d++}else if(M.isDirectionalLight){const E=n.directional[h];E.direction.setFromMatrixPosition(M.matrixWorld),i.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(i),E.direction.transformDirection(x),h++}else if(M.isSpotLight){const E=n.spot[p];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(x),E.direction.setFromMatrixPosition(M.matrixWorld),i.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(i),E.direction.transformDirection(x),p++}else if(M.isRectAreaLight){const E=n.rectArea[g];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(x),a.identity(),r.copy(M.matrixWorld),r.premultiply(x),a.extractRotation(r),E.halfWidth.set(M.width*.5,0,0),E.halfHeight.set(0,M.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),g++}else if(M.isPointLight){const E=n.point[f];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(x),f++}else if(M.isHemisphereLight){const E=n.hemi[m];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(x),m++}}}return{setup:o,setupView:c,state:n}}function Rh(s){const e=new cv(s),t=[],n=[],i=[];function r(d){u.camera=d,t.length=0,n.length=0,i.length=0}function a(d){d.isLightProbeGrid?i.push(d):t.push(d)}function o(d){n.push(d)}function c(){e.setup(t),i.sort((d,h)=>d.priority-h.priority||d.id-h.id)}function l(d){e.setupView(t,d)}const u={lightsArray:t,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function hv(s){let e=new WeakMap;function t(i,r=0){const a=e.get(i);let o;return a===void 0?(o=new Rh(s),e.set(i,[o])):r>=a.length?(o=new Rh(s),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const uv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,dv=`uniform sampler2D shadow_pass;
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
}`,fv=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],pv=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],Ch=new _t,Hs=new k,Mo=new k;function mv(s,e,t){let n=new ir;const i=new re,r=new re,a=new Pt,o=new wp,c=new Ep,l={},u=t.maxTextureSize,d={[Di]:jt,[jt]:Di,[Pn]:Pn},h=new an({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new re},radius:{value:4}},vertexShader:uv,fragmentShader:dv}),f=h.clone();f.defines.HORIZONTAL_PASS=1;const p=new Tt;p.setAttribute("position",new hn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new Se(p,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=$s;let x=this.type;this.render=function(w,v,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;this.type===Id&&($e("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=$s);const L=s.getRenderTarget(),C=s.getActiveCubeFace(),D=s.getActiveMipmapLevel(),O=s.state;O.setBlending(Pi),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);const I=x!==this.type;I&&v.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(P=>P.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,P=w.length;U<P;U++){const B=w[U],G=B.shadow;if(G===void 0){$e("WebGLShadowMap:",B,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;i.copy(G.mapSize);const q=G.getFrameExtents();i.multiply(q),r.copy(G.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(r.x=Math.floor(u/q.x),i.x=r.x*q.x,G.mapSize.x=r.x),i.y>u&&(r.y=Math.floor(u/q.y),i.y=r.y*q.y,G.mapSize.y=r.y));const X=s.state.buffers.depth.getReversed();if(G.camera._reversedDepth=X,G.map===null||I===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===Ws){if(B.isPointLight){$e("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new ln(i.x,i.y,{format:Fi,type:on,minFilter:rn,magFilter:rn,generateMipmaps:!1}),G.map.texture.name=B.name+".shadowMap",G.map.depthTexture=new _s(i.x,i.y,pn),G.map.depthTexture.name=B.name+".shadowMapDepth",G.map.depthTexture.format=ni,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=Dt,G.map.depthTexture.magFilter=Dt}else B.isPointLight?(G.map=new $l(i.x),G.map.depthTexture=new Nu(i.x,Bn)):(G.map=new ln(i.x,i.y),G.map.depthTexture=new _s(i.x,i.y,Bn)),G.map.depthTexture.name=B.name+".shadowMap",G.map.depthTexture.format=ni,this.type===$s?(G.map.depthTexture.compareFunction=X?gu:mu,G.map.depthTexture.minFilter=rn,G.map.depthTexture.magFilter=rn):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=Dt,G.map.depthTexture.magFilter=Dt);G.camera.updateProjectionMatrix()}G.map.isWebGLCubeRenderTarget!==!0&&(G.map.width!==i.x||G.map.height!==i.y)&&G.map.setSize(i.x,i.y);const ie=G.map.isWebGLCubeRenderTarget?6:G.getViewportCount();B.isPointLight!==!0&&G.updateMatrices(B,S);const ue=(G.camera.layers.mask&4294967294)!==0?G.camera.layers:S.layers;for(let W=0;W<ie;W++){const he=G.getCamera(W);if(B.isPointLight){const K=G.camera,be=G.matrix,Ne=B.distance||K.far;Ne!==K.far&&(K.far=Ne,K.updateProjectionMatrix()),Hs.setFromMatrixPosition(B.matrixWorld),K.position.copy(Hs),Mo.copy(K.position),Mo.add(fv[W]),K.up.copy(pv[W]),K.lookAt(Mo),K.updateMatrixWorld(),be.makeTranslation(-Hs.x,-Hs.y,-Hs.z),Ch.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),G._frustum.setFromProjectionMatrix(Ch,K.coordinateSystem,K.reversedDepth)}if(G.map.isWebGLCubeRenderTarget)s.setRenderTarget(G.map,W),s.clear();else{W===0&&(s.setRenderTarget(G.map),s.clear());const K=G.getViewport(W);a.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),O.viewport(a)}n=G.getFrustum(W),M(v,S,he,B,ue,this.type)}G.isPointLightShadow!==!0&&this.type===Ws&&_(G,S),G.needsUpdate=!1}x=this.type,m.needsUpdate=!1,s.setRenderTarget(L,C,D)};function _(w,v){const S=e.update(g);h.defines.VSM_SAMPLES!==w.blurSamples&&(h.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null?w.mapPass=new ln(i.x,i.y,{format:Fi,type:on}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),h.uniforms.shadow_pass.value=w.map.depthTexture,h.uniforms.resolution.value.set(w.map.width,w.map.height),h.uniforms.radius.value=w.radius,s.setRenderTarget(w.mapPass),s.clear(),s.renderBufferDirect(v,null,S,h,g,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,s.setRenderTarget(w.map),s.clear(),s.renderBufferDirect(v,null,S,f,g,null)}function y(w,v,S,L){let C=null;const D=S.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(D!==void 0)C=D;else if(C=S.isPointLight===!0?c:o,s.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){const O=C.uuid,I=v.uuid;let U=l[O];U===void 0&&(U={},l[O]=U);let P=U[I];P===void 0&&(P=C.clone(),U[I]=P,v.addEventListener("dispose",E)),C=P}if(C.visible=v.visible,C.wireframe=v.wireframe,L===Ws?C.side=v.shadowSide!==null?v.shadowSide:v.side:C.side=v.shadowSide!==null?v.shadowSide:d[v.side],C.alphaMap=v.alphaMap,C.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,C.map=v.map,C.clipShadows=v.clipShadows,C.clippingPlanes=v.clippingPlanes,C.clipIntersection=v.clipIntersection,C.displacementMap=v.displacementMap,C.displacementScale=v.displacementScale,C.displacementBias=v.displacementBias,C.wireframeLinewidth=v.wireframeLinewidth,C.linewidth=v.linewidth,S.isPointLight===!0&&C.isMeshDistanceMaterial===!0){const O=s.properties.get(C);O.light=S}return C}function M(w,v,S,L,C,D){if(w.visible===!1)return;if(w.layers.test(C)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&D===Ws)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,w.matrixWorld);const U=e.update(w),P=w.material;if(Array.isArray(P)){const B=U.groups;for(let G=0,q=B.length;G<q;G++){const X=B[G],ie=P[X.materialIndex];if(ie&&ie.visible){const ue=y(w,ie,L,D);w.onBeforeShadow(s,w,v,S,U,ue,X),s.renderBufferDirect(S,null,U,ue,w,X),w.onAfterShadow(s,w,v,S,U,ue,X)}}}else if(P.visible){const B=y(w,P,L,D);w.onBeforeShadow(s,w,v,S,U,B,null),s.renderBufferDirect(S,null,U,B,w,null),w.onAfterShadow(s,w,v,S,U,B,null)}}const I=w.children;for(let U=0,P=I.length;U<P;U++)M(I[U],v,S,L,C,D)}function E(w){w.target.removeEventListener("dispose",E);for(const S in l){const L=l[S],C=w.target.uuid;C in L&&(L[C].dispose(),delete L[C])}}}function gv(s,e){function t(){let F=!1;const ee=new Pt;let le=null;const de=new Pt(0,0,0,0);return{setMask:function(we){le!==we&&!F&&(s.colorMask(we,we,we,we),le=we)},setLocked:function(we){F=we},setClear:function(we,Te,Xe,ce,et){et===!0&&(we*=ce,Te*=ce,Xe*=ce),ee.set(we,Te,Xe,ce),de.equals(ee)===!1&&(s.clearColor(we,Te,Xe,ce),de.copy(ee))},reset:function(){F=!1,le=null,de.set(-1,0,0,0)}}}function n(){let F=!1,ee=!1,le=null,de=null,we=null;return{setReversed:function(Te){if(ee!==Te){const Xe=e.get("EXT_clip_control");Te?Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.ZERO_TO_ONE_EXT):Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.NEGATIVE_ONE_TO_ONE_EXT),ee=Te;const ce=we;we=null,this.setClear(ce)}},getReversed:function(){return ee},setTest:function(Te){Te?Ee(s.DEPTH_TEST):He(s.DEPTH_TEST)},setMask:function(Te){le!==Te&&!F&&(s.depthMask(Te),le=Te)},setFunc:function(Te){if(ee&&(Te=ff[Te]),de!==Te){switch(Te){case Ao:s.depthFunc(s.NEVER);break;case Ro:s.depthFunc(s.ALWAYS);break;case Co:s.depthFunc(s.LESS);break;case Qs:s.depthFunc(s.LEQUAL);break;case Po:s.depthFunc(s.EQUAL);break;case No:s.depthFunc(s.GEQUAL);break;case Lo:s.depthFunc(s.GREATER);break;case Io:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}de=Te}},setLocked:function(Te){F=Te},setClear:function(Te){we!==Te&&(we=Te,ee&&(Te=1-Te),s.clearDepth(Te))},reset:function(){F=!1,le=null,de=null,we=null,ee=!1}}}function i(){let F=!1,ee=null,le=null,de=null,we=null,Te=null,Xe=null,ce=null,et=null;return{setTest:function(ze){F||(ze?Ee(s.STENCIL_TEST):He(s.STENCIL_TEST))},setMask:function(ze){ee!==ze&&!F&&(s.stencilMask(ze),ee=ze)},setFunc:function(ze,Ae,tt){(le!==ze||de!==Ae||we!==tt)&&(s.stencilFunc(ze,Ae,tt),le=ze,de=Ae,we=tt)},setOp:function(ze,Ae,tt){(Te!==ze||Xe!==Ae||ce!==tt)&&(s.stencilOp(ze,Ae,tt),Te=ze,Xe=Ae,ce=tt)},setLocked:function(ze){F=ze},setClear:function(ze){et!==ze&&(s.clearStencil(ze),et=ze)},reset:function(){F=!1,ee=null,le=null,de=null,we=null,Te=null,Xe=null,ce=null,et=null}}}const r=new t,a=new n,o=new i;let c={};const l=new WeakMap;let u={},d={},h={},f=new WeakMap,p=[],g=null,m=!1,x=null,_=null,y=null,M=null,E=null,w=null,v=null,S=new Ke(0,0,0),L=0,C=!1,D=null,O=null,I=null,U=null,P=null;const B=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,q=0;const X=s.getParameter(s.VERSION);X.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(X)[1]),G=q>=1):X.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),G=q>=2);let ie=null,ue={};const W=s.getParameter(s.SCISSOR_BOX),he=s.getParameter(s.VIEWPORT),K=new Pt().fromArray(W),be=new Pt().fromArray(he);function Ne(F,ee,le,de){const we=new Uint8Array(4),Te=s.createTexture();s.bindTexture(F,Te),s.texParameteri(F,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(F,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Xe=0;Xe<le;Xe++)F===s.TEXTURE_3D||F===s.TEXTURE_2D_ARRAY?s.texImage3D(ee,0,s.RGBA,1,1,de,0,s.RGBA,s.UNSIGNED_BYTE,we):s.texImage2D(ee+Xe,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,we);return Te}const Ge={};Ge[s.TEXTURE_2D]=Ne(s.TEXTURE_2D,s.TEXTURE_2D,1),Ge[s.TEXTURE_CUBE_MAP]=Ne(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ge[s.TEXTURE_2D_ARRAY]=Ne(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ge[s.TEXTURE_3D]=Ne(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Ee(s.DEPTH_TEST),a.setFunc(Qs),ye(!1),Je(gc),Ee(s.CULL_FACE),fe(Pi);function Ee(F){u[F]!==!0&&(s.enable(F),u[F]=!0)}function He(F){u[F]!==!1&&(s.disable(F),u[F]=!1)}function At(F,ee){return F===s.FRAMEBUFFER?h[s.DRAW_FRAMEBUFFER]===ee&&h[s.READ_FRAMEBUFFER]===ee?!1:(s.bindFramebuffer(s.FRAMEBUFFER,ee),h[s.DRAW_FRAMEBUFFER]=ee,h[s.READ_FRAMEBUFFER]=ee,!0):h[F]===ee?!1:(s.bindFramebuffer(F,ee),h[F]=ee,!0)}function Ve(F){return F===s.FRAMEBUFFER&&(F=s.DRAW_FRAMEBUFFER),h[F]||null}function it(F,ee){let le=p,de=!1;if(F){le=f.get(ee),le===void 0&&(le=[],f.set(ee,le));const we=F.textures;if(le.length!==we.length||le[0]!==s.COLOR_ATTACHMENT0){for(let Te=0,Xe=we.length;Te<Xe;Te++)le[Te]=s.COLOR_ATTACHMENT0+Te;le.length=we.length,de=!0}}else le[0]!==s.BACK&&(le[0]=s.BACK,de=!0);de&&s.drawBuffers(le)}function dt(F){return g!==F?(s.useProgram(F),g=F,!0):!1}const ae={[us]:s.FUNC_ADD,[Ud]:s.FUNC_SUBTRACT,[Fd]:s.FUNC_REVERSE_SUBTRACT};ae[zd]=s.MIN,ae[kd]=s.MAX;const ge={[Od]:s.ZERO,[Bd]:s.ONE,[Gd]:s.SRC_COLOR,[au]:s.SRC_ALPHA,[jd]:s.SRC_ALPHA_SATURATE,[Xd]:s.DST_COLOR,[Vd]:s.DST_ALPHA,[Hd]:s.ONE_MINUS_SRC_COLOR,[ou]:s.ONE_MINUS_SRC_ALPHA,[qd]:s.ONE_MINUS_DST_COLOR,[Wd]:s.ONE_MINUS_DST_ALPHA,[Yd]:s.CONSTANT_COLOR,[$d]:s.ONE_MINUS_CONSTANT_COLOR,[Kd]:s.CONSTANT_ALPHA,[Zd]:s.ONE_MINUS_CONSTANT_ALPHA};function fe(F,ee,le,de,we,Te,Xe,ce,et,ze){if(F===Pi){m===!0&&(He(s.BLEND),m=!1);return}if(m===!1&&(Ee(s.BLEND),m=!0),F!==Dd){if(F!==x||ze!==C){if((_!==us||E!==us)&&(s.blendEquation(s.FUNC_ADD),_=us,E=us),ze)switch(F){case Ni:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case mi:s.blendFunc(s.ONE,s.ONE);break;case xc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case vc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:mt("WebGLState: Invalid blending: ",F);break}else switch(F){case Ni:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case mi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case xc:mt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case vc:mt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:mt("WebGLState: Invalid blending: ",F);break}y=null,M=null,w=null,v=null,S.set(0,0,0),L=0,x=F,C=ze}return}we=we||ee,Te=Te||le,Xe=Xe||de,(ee!==_||we!==E)&&(s.blendEquationSeparate(ae[ee],ae[we]),_=ee,E=we),(le!==y||de!==M||Te!==w||Xe!==v)&&(s.blendFuncSeparate(ge[le],ge[de],ge[Te],ge[Xe]),y=le,M=de,w=Te,v=Xe),(ce.equals(S)===!1||et!==L)&&(s.blendColor(ce.r,ce.g,ce.b,et),S.copy(ce),L=et),x=F,C=!1}function Pe(F,ee){F.side===Pn?He(s.CULL_FACE):Ee(s.CULL_FACE);let le=F.side===jt;ee&&(le=!le),ye(le),F.blending===Ni&&F.transparent===!1?fe(Pi):fe(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);const de=F.stencilWrite;o.setTest(de),de&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),at(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?Ee(s.SAMPLE_ALPHA_TO_COVERAGE):He(s.SAMPLE_ALPHA_TO_COVERAGE)}function ye(F){D!==F&&(F?s.frontFace(s.CW):s.frontFace(s.CCW),D=F)}function Je(F){F!==Nd?(Ee(s.CULL_FACE),F!==O&&(F===gc?s.cullFace(s.BACK):F===Ld?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):He(s.CULL_FACE),O=F}function ke(F){F!==I&&(G&&s.lineWidth(F),I=F)}function at(F,ee,le){F?(Ee(s.POLYGON_OFFSET_FILL),(U!==ee||P!==le)&&(U=ee,P=le,a.getReversed()&&(ee=-ee,le=-le),s.polygonOffset(ee,le))):He(s.POLYGON_OFFSET_FILL)}function ct(F){F?Ee(s.SCISSOR_TEST):He(s.SCISSOR_TEST)}function gt(F){F===void 0&&(F=s.TEXTURE0+B-1),ie!==F&&(s.activeTexture(F),ie=F)}function V(F,ee,le){le===void 0&&(ie===null?le=s.TEXTURE0+B-1:le=ie);let de=ue[le];de===void 0&&(de={type:void 0,texture:void 0},ue[le]=de),(de.type!==F||de.texture!==ee)&&(ie!==le&&(s.activeTexture(le),ie=le),s.bindTexture(F,ee||Ge[F]),de.type=F,de.texture=ee)}function zt(){const F=ue[ie];F!==void 0&&F.type!==void 0&&(s.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function ot(){try{s.compressedTexImage2D(...arguments)}catch(F){mt("WebGLState:",F)}}function St(){try{s.compressedTexImage3D(...arguments)}catch(F){mt("WebGLState:",F)}}function pe(){try{s.texSubImage2D(...arguments)}catch(F){mt("WebGLState:",F)}}function Lt(){try{s.texSubImage3D(...arguments)}catch(F){mt("WebGLState:",F)}}function We(){try{s.compressedTexSubImage2D(...arguments)}catch(F){mt("WebGLState:",F)}}function Ye(){try{s.compressedTexSubImage3D(...arguments)}catch(F){mt("WebGLState:",F)}}function N(){try{s.texStorage2D(...arguments)}catch(F){mt("WebGLState:",F)}}function T(){try{s.texStorage3D(...arguments)}catch(F){mt("WebGLState:",F)}}function j(){try{s.texImage2D(...arguments)}catch(F){mt("WebGLState:",F)}}function oe(){try{s.texImage3D(...arguments)}catch(F){mt("WebGLState:",F)}}function se(F){return d[F]!==void 0?d[F]:s.getParameter(F)}function me(F,ee){d[F]!==ee&&(s.pixelStorei(F,ee),d[F]=ee)}function ve(F){K.equals(F)===!1&&(s.scissor(F.x,F.y,F.z,F.w),K.copy(F))}function te(F){be.equals(F)===!1&&(s.viewport(F.x,F.y,F.z,F.w),be.copy(F))}function ne(F,ee){let le=l.get(ee);le===void 0&&(le=new WeakMap,l.set(ee,le));let de=le.get(F);de===void 0&&(de=s.getUniformBlockIndex(ee,F.name),s.uniformBlockBinding(ee,de,de),le.set(F,de))}function xe(F,ee,le){const we=l.get(ee).get(F);c[we]!==le&&(s.bindBufferBase(s.UNIFORM_BUFFER,we,le),c[we]=le)}function Ie(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),u={},d={},ie=null,ue={},h={},c={},f=new WeakMap,p=[],g=null,m=!1,x=null,_=null,y=null,M=null,E=null,w=null,v=null,S=new Ke(0,0,0),L=0,C=!1,D=null,O=null,I=null,U=null,P=null,K.set(0,0,s.canvas.width,s.canvas.height),be.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Ee,disable:He,bindFramebuffer:At,getBoundFramebuffer:Ve,drawBuffers:it,useProgram:dt,setBlending:fe,setMaterial:Pe,setFlipSided:ye,setCullFace:Je,setLineWidth:ke,setPolygonOffset:at,setScissorTest:ct,activeTexture:gt,bindTexture:V,unbindTexture:zt,compressedTexImage2D:ot,compressedTexImage3D:St,texImage2D:j,texImage3D:oe,pixelStorei:me,getParameter:se,updateUBOMapping:ne,uniformBlockBinding:xe,texStorage2D:N,texStorage3D:T,texSubImage2D:pe,texSubImage3D:Lt,compressedTexSubImage2D:We,compressedTexSubImage3D:Ye,scissor:ve,viewport:te,reset:Ie}}function xv(s,e,t,n,i,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new re,u=new WeakMap,d=new Set;let h;const f=new WeakMap,p=new Set,g=new FinalizationRegistry(N=>p.delete(N));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(N,T){return m?new OffscreenCanvas(N,T):Ma("canvas")}function _(N,T,j){let oe=1;const se=Ye(N);if((se.width>j||se.height>j)&&(oe=j/Math.max(se.width,se.height)),oe<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){const me=Math.floor(oe*se.width),ve=Math.floor(oe*se.height);h===void 0&&(h=x(me,ve));const te=T?x(me,ve):h;return te.width=me,te.height=ve,te.getContext("2d").drawImage(N,0,0,me,ve),$e("WebGLRenderer: Texture has been resized from ("+se.width+"x"+se.height+") to ("+me+"x"+ve+")."),te}else return"data"in N&&$e("WebGLRenderer: Image in DataTexture is too big ("+se.width+"x"+se.height+")."),N;return N}function y(N){return N.type===pn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:N.generateMipmaps}function M(N){s.generateMipmap(N)}function E(N){return N.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:N.isWebGL3DRenderTarget?s.TEXTURE_3D:N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function w(N,T,j,oe,se,me=!1){if(N!==null){if(s[N]!==void 0)return s[N];$e("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let ve;oe&&(ve=e.get("EXT_texture_norm16"),ve||$e("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let te=T;if(T===s.RED&&(j===s.FLOAT&&(te=s.R32F),j===s.HALF_FLOAT&&(te=s.R16F),j===s.UNSIGNED_BYTE&&(te=s.R8),j===s.UNSIGNED_SHORT&&ve&&(te=ve.R16_EXT),j===s.SHORT&&ve&&(te=ve.R16_SNORM_EXT)),T===s.RED_INTEGER&&(j===s.UNSIGNED_BYTE&&(te=s.R8UI),j===s.UNSIGNED_SHORT&&(te=s.R16UI),j===s.UNSIGNED_INT&&(te=s.R32UI),j===s.BYTE&&(te=s.R8I),j===s.SHORT&&(te=s.R16I),j===s.INT&&(te=s.R32I)),T===s.RG&&(j===s.FLOAT&&(te=s.RG32F),j===s.HALF_FLOAT&&(te=s.RG16F),j===s.UNSIGNED_BYTE&&(te=s.RG8),j===s.UNSIGNED_SHORT&&ve&&(te=ve.RG16_EXT),j===s.SHORT&&ve&&(te=ve.RG16_SNORM_EXT)),T===s.RG_INTEGER&&(j===s.UNSIGNED_BYTE&&(te=s.RG8UI),j===s.UNSIGNED_SHORT&&(te=s.RG16UI),j===s.UNSIGNED_INT&&(te=s.RG32UI),j===s.BYTE&&(te=s.RG8I),j===s.SHORT&&(te=s.RG16I),j===s.INT&&(te=s.RG32I)),T===s.RGB_INTEGER&&(j===s.UNSIGNED_BYTE&&(te=s.RGB8UI),j===s.UNSIGNED_SHORT&&(te=s.RGB16UI),j===s.UNSIGNED_INT&&(te=s.RGB32UI),j===s.BYTE&&(te=s.RGB8I),j===s.SHORT&&(te=s.RGB16I),j===s.INT&&(te=s.RGB32I)),T===s.RGBA_INTEGER&&(j===s.UNSIGNED_BYTE&&(te=s.RGBA8UI),j===s.UNSIGNED_SHORT&&(te=s.RGBA16UI),j===s.UNSIGNED_INT&&(te=s.RGBA32UI),j===s.BYTE&&(te=s.RGBA8I),j===s.SHORT&&(te=s.RGBA16I),j===s.INT&&(te=s.RGBA32I)),T===s.RGB&&(j===s.UNSIGNED_SHORT&&ve&&(te=ve.RGB16_EXT),j===s.SHORT&&ve&&(te=ve.RGB16_SNORM_EXT),j===s.UNSIGNED_INT_5_9_9_9_REV&&(te=s.RGB9_E5),j===s.UNSIGNED_INT_10F_11F_11F_REV&&(te=s.R11F_G11F_B10F)),T===s.RGBA){const ne=me?_a:ut.getTransfer(se);j===s.FLOAT&&(te=s.RGBA32F),j===s.HALF_FLOAT&&(te=s.RGBA16F),j===s.UNSIGNED_BYTE&&(te=ne===Mt?s.SRGB8_ALPHA8:s.RGBA8),j===s.UNSIGNED_SHORT&&ve&&(te=ve.RGBA16_EXT),j===s.SHORT&&ve&&(te=ve.RGBA16_SNORM_EXT),j===s.UNSIGNED_SHORT_4_4_4_4&&(te=s.RGBA4),j===s.UNSIGNED_SHORT_5_5_5_1&&(te=s.RGB5_A1)}return(te===s.R16F||te===s.R32F||te===s.RG16F||te===s.RG32F||te===s.RGBA16F||te===s.RGBA32F)&&e.get("EXT_color_buffer_float"),te}function v(N,T){let j;return N?T===null||T===Bn||T===xs?j=s.DEPTH24_STENCIL8:T===pn?j=s.DEPTH32F_STENCIL8:T===tr&&(j=s.DEPTH24_STENCIL8,$e("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Bn||T===xs?j=s.DEPTH_COMPONENT24:T===pn?j=s.DEPTH_COMPONENT32F:T===tr&&(j=s.DEPTH_COMPONENT16),j}function S(N,T){return y(N)===!0||N.isFramebufferTexture&&N.minFilter!==Dt&&N.minFilter!==rn?Math.log2(Math.max(T.width,T.height))+1:N.mipmaps.length>0?N.mipmaps.length:N.isCompressedTexture&&Array.isArray(N.image)?T.mipmaps.length:1}function L(N){const T=new WeakRef(N);n.get(N).__ref=T,p.add(T),g.register(N,T,T)}function C(N){const T=n.get(N).__ref;T!==void 0&&(p.delete(T),g.unregister(T))}function D(N){I(N.target)}function O(N){U(N.target)}function I(N){N.removeEventListener("dispose",D),C(N),B(N),N.isVideoTexture&&u.delete(N),N.isHTMLTexture&&d.delete(N)}function U(N){N.removeEventListener("dispose",O),C(N),q(N)}function P(){for(const N of p){const T=N.deref();T!==void 0&&(T.isRenderTarget===!0?U(T):I(T))}p.clear(),d.clear()}function B(N){const T=n.get(N);if(T.__webglInit===void 0)return;const j=N.source,oe=f.get(j);if(oe){const se=oe[T.__cacheKey];se.usedTimes--,se.usedTimes===0&&G(N),Object.keys(oe).length===0&&f.delete(j)}n.remove(N)}function G(N){const T=n.get(N);s.deleteTexture(T.__webglTexture);const j=N.source,oe=f.get(j);delete oe[T.__cacheKey],a.memory.textures--}function q(N){const T=n.get(N);T.__depthDisposeCallback&&T.__depthDisposeCallback();const j=N.depthTexture;if(j&&j.renderTarget===N&&I(j),N.isWebGLCubeRenderTarget)for(let se=0;se<6;se++){if(Array.isArray(T.__webglFramebuffer[se]))for(let me=0;me<T.__webglFramebuffer[se].length;me++)s.deleteFramebuffer(T.__webglFramebuffer[se][me]);else s.deleteFramebuffer(T.__webglFramebuffer[se]);T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer[se])}else{if(Array.isArray(T.__webglFramebuffer))for(let se=0;se<T.__webglFramebuffer.length;se++)s.deleteFramebuffer(T.__webglFramebuffer[se]);else s.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&s.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let se=0;se<T.__webglColorRenderbuffer.length;se++)T.__webglColorRenderbuffer[se]&&s.deleteRenderbuffer(T.__webglColorRenderbuffer[se]);T.__webglDepthRenderbuffer&&s.deleteRenderbuffer(T.__webglDepthRenderbuffer)}const oe=N.textures;for(let se=0,me=oe.length;se<me;se++){const ve=n.get(oe[se]);ve.__webglTexture&&(s.deleteTexture(ve.__webglTexture),a.memory.textures--),n.remove(oe[se])}n.remove(N)}let X=0;function ie(){X=0}function ue(){return X}function W(N){X=N}function he(){const N=X;return N>=i.maxTextures&&$e("WebGLTextures: Trying to use "+(N+1)+" texture units while this GPU supports only "+i.maxTextures),X+=1,N}function K(N){const T=[];return T.push(N.wrapS),T.push(N.wrapT),T.push(N.wrapR||0),T.push(N.magFilter),T.push(N.minFilter),T.push(N.anisotropy),T.push(N.internalFormat),T.push(N.format),T.push(N.type),T.push(N.generateMipmaps),T.push(N.mipmapsAutoUpdate),T.push(N.premultiplyAlpha),T.push(N.flipY),T.push(N.unpackAlignment),T.push(N.colorSpace),T.join()}function be(N,T){const j=n.get(N);if(N.isVideoTexture&&Lt(N),N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&j.__version!==N.version){const oe=N.image;if(oe===null)$e("WebGLRenderer: Texture marked for update but no image data found.");else if(oe.complete===!1)$e("WebGLRenderer: Texture marked for update but image is incomplete");else{fe(j,N,T);return}}else N.isExternalTexture&&(j.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,j.__webglTexture,s.TEXTURE0+T)}function Ne(N,T){const j=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&j.__version!==N.version){fe(j,N,T);return}else N.isExternalTexture&&(j.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(s.TEXTURE_2D_ARRAY,j.__webglTexture,s.TEXTURE0+T)}function Ge(N,T){const j=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&j.__version!==N.version){fe(j,N,T);return}t.bindTexture(s.TEXTURE_3D,j.__webglTexture,s.TEXTURE0+T)}function Ee(N,T){const j=n.get(N);if(N.version>0&&j.__version!==N.version){Pe(j,N,T);return}t.bindTexture(s.TEXTURE_CUBE_MAP,j.__webglTexture,s.TEXTURE0+T)}const He={[er]:s.REPEAT,[Jn]:s.CLAMP_TO_EDGE,[Do]:s.MIRRORED_REPEAT},At={[Dt]:s.NEAREST,[Ba]:s.NEAREST_MIPMAP_NEAREST,[_c]:s.NEAREST_MIPMAP_LINEAR,[rn]:s.LINEAR,[ef]:s.LINEAR_MIPMAP_NEAREST,[gs]:s.LINEAR_MIPMAP_LINEAR},Ve={[rf]:s.NEVER,[xu]:s.ALWAYS,[af]:s.LESS,[mu]:s.LEQUAL,[of]:s.EQUAL,[gu]:s.GEQUAL,[lf]:s.GREATER,[cf]:s.NOTEQUAL};function it(N,T){let j=T.magFilter,oe=T.minFilter;if(T.type===pn&&T.format!==ni&&T.format!==Yn&&e.has("OES_texture_float_linear")===!1&&((j!==Dt||oe!==Dt&&oe!==Ba)&&Qn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),j=Dt,oe=oe!==Dt&&oe!==rn&&T.mipmaps.length>0?Ba:Dt),s.texParameteri(N,s.TEXTURE_WRAP_S,He[T.wrapS]),s.texParameteri(N,s.TEXTURE_WRAP_T,He[T.wrapT]),(N===s.TEXTURE_3D||N===s.TEXTURE_2D_ARRAY)&&s.texParameteri(N,s.TEXTURE_WRAP_R,He[T.wrapR]),s.texParameteri(N,s.TEXTURE_MAG_FILTER,At[j]),s.texParameteri(N,s.TEXTURE_MIN_FILTER,At[oe]),T.compareFunction&&(s.texParameteri(N,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(N,s.TEXTURE_COMPARE_FUNC,Ve[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===Dt||T.minFilter!==_c&&T.minFilter!==gs||T.type===pn&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){const se=e.get("EXT_texture_filter_anisotropic");s.texParameterf(N,se.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,i.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function dt(N,T){let j=!1;N.__webglInit===void 0&&(N.__webglInit=!0,T.addEventListener("dispose",D),L(T));const oe=T.source;let se=f.get(oe);se===void 0&&(se={},f.set(oe,se));const me=K(T);if(me!==N.__cacheKey){se[me]===void 0&&(se[me]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,j=!0),se[me].usedTimes++;const ve=se[N.__cacheKey];ve!==void 0&&(se[N.__cacheKey].usedTimes--,ve.usedTimes===0&&G(T)),N.__cacheKey=me,N.__webglTexture=se[me].texture}return j}function ae(N,T,j){return Math.floor(Math.floor(N/j)/T)}function ge(N,T,j,oe){const me=N.updateRanges;if(me.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,T.width,T.height,j,oe,T.data);else{me.sort((Ie,F)=>Ie.start-F.start);let ve=0;for(let Ie=1;Ie<me.length;Ie++){const F=me[ve],ee=me[Ie],le=F.start+F.count,de=ae(ee.start,T.width,4),we=ae(F.start,T.width,4);ee.start<=le+1&&de===we&&ae(ee.start+ee.count-1,T.width,4)===de?F.count=Math.max(F.count,ee.start+ee.count-F.start):(++ve,me[ve]=ee)}me.length=ve+1;const te=t.getParameter(s.UNPACK_ROW_LENGTH),ne=t.getParameter(s.UNPACK_SKIP_PIXELS),xe=t.getParameter(s.UNPACK_SKIP_ROWS);t.pixelStorei(s.UNPACK_ROW_LENGTH,T.width);for(let Ie=0,F=me.length;Ie<F;Ie++){const ee=me[Ie],le=Math.floor(ee.start/4),de=Math.ceil(ee.count/4),we=le%T.width,Te=Math.floor(le/T.width),Xe=de,ce=1;t.pixelStorei(s.UNPACK_SKIP_PIXELS,we),t.pixelStorei(s.UNPACK_SKIP_ROWS,Te),t.texSubImage2D(s.TEXTURE_2D,0,we,Te,Xe,ce,j,oe,T.data)}N.clearUpdateRanges(),t.pixelStorei(s.UNPACK_ROW_LENGTH,te),t.pixelStorei(s.UNPACK_SKIP_PIXELS,ne),t.pixelStorei(s.UNPACK_SKIP_ROWS,xe)}}function fe(N,T,j){let oe=s.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(oe=s.TEXTURE_2D_ARRAY),T.isData3DTexture&&(oe=s.TEXTURE_3D);const se=dt(N,T),me=T.source;t.bindTexture(oe,N.__webglTexture,s.TEXTURE0+j);const ve=n.get(me);if(me.version!==ve.__version||se===!0){if(t.activeTexture(s.TEXTURE0+j),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){const ce=ut.getPrimaries(ut.workingColorSpace),et=T.colorSpace===$n?null:ut.getPrimaries(T.colorSpace),ze=T.colorSpace===$n||ce===et?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ze)}t.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment);let ne=_(T.image,!1,i.maxTextureSize);ne=We(T,ne);const xe=r.convert(T.format,T.colorSpace),Ie=r.convert(T.type);let F=w(T.internalFormat,xe,Ie,T.normalized,T.colorSpace,T.isVideoTexture);it(oe,T);let ee;const le=T.mipmaps,de=T.isVideoTexture!==!0,we=ve.__version===void 0||se===!0,Te=me.dataReady,Xe=S(T,ne);if(T.isDepthTexture)F=v(T.format===Yn,T.type),we&&(de?t.texStorage2D(s.TEXTURE_2D,1,F,ne.width,ne.height):t.texImage2D(s.TEXTURE_2D,0,F,ne.width,ne.height,0,xe,Ie,null));else if(T.isDataTexture)if(le.length>0){de&&we&&t.texStorage2D(s.TEXTURE_2D,Xe,F,le[0].width,le[0].height);for(let ce=0,et=le.length;ce<et;ce++)ee=le[ce],de?Te&&t.texSubImage2D(s.TEXTURE_2D,ce,0,0,ee.width,ee.height,xe,Ie,ee.data):t.texImage2D(s.TEXTURE_2D,ce,F,ee.width,ee.height,0,xe,Ie,ee.data);T.generateMipmaps=!1}else de?(we&&t.texStorage2D(s.TEXTURE_2D,Xe,F,ne.width,ne.height),Te&&ge(T,ne,xe,Ie)):t.texImage2D(s.TEXTURE_2D,0,F,ne.width,ne.height,0,xe,Ie,ne.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){de&&we&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Xe,F,le[0].width,le[0].height,ne.depth);for(let ce=0,et=le.length;ce<et;ce++)if(ee=le[ce],T.format!==On)if(xe!==null)if(de){if(Te)if(T.layerUpdates.size>0){const ze=lh(ee.width,ee.height,T.format,T.type);for(const Ae of T.layerUpdates){const tt=ee.data.subarray(Ae*ze/ee.data.BYTES_PER_ELEMENT,(Ae+1)*ze/ee.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ce,0,0,Ae,ee.width,ee.height,1,xe,tt)}}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ce,0,0,0,ee.width,ee.height,ne.depth,xe,ee.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,ce,F,ee.width,ee.height,ne.depth,0,ee.data,0,0);else $e("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else de?Te&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,ce,0,0,0,ee.width,ee.height,ne.depth,xe,Ie,ee.data):t.texImage3D(s.TEXTURE_2D_ARRAY,ce,F,ee.width,ee.height,ne.depth,0,xe,Ie,ee.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{de&&we&&t.texStorage2D(s.TEXTURE_2D,Xe,F,le[0].width,le[0].height);for(let ce=0,et=le.length;ce<et;ce++)ee=le[ce],T.format!==On?xe!==null?de?Te&&t.compressedTexSubImage2D(s.TEXTURE_2D,ce,0,0,ee.width,ee.height,xe,ee.data):t.compressedTexImage2D(s.TEXTURE_2D,ce,F,ee.width,ee.height,0,ee.data):$e("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):de?Te&&t.texSubImage2D(s.TEXTURE_2D,ce,0,0,ee.width,ee.height,xe,Ie,ee.data):t.texImage2D(s.TEXTURE_2D,ce,F,ee.width,ee.height,0,xe,Ie,ee.data)}else if(T.isDataArrayTexture)if(de){if(we&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Xe,F,ne.width,ne.height,ne.depth),Te)if(T.layerUpdates.size>0){const ce=lh(ne.width,ne.height,T.format,T.type);for(const et of T.layerUpdates){const ze=ne.data.subarray(et*ce/ne.data.BYTES_PER_ELEMENT,(et+1)*ce/ne.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,et,ne.width,ne.height,1,xe,Ie,ze)}T.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,xe,Ie,ne.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,F,ne.width,ne.height,ne.depth,0,xe,Ie,ne.data);else if(T.isData3DTexture)de?(we&&t.texStorage3D(s.TEXTURE_3D,Xe,F,ne.width,ne.height,ne.depth),Te&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,xe,Ie,ne.data)):t.texImage3D(s.TEXTURE_3D,0,F,ne.width,ne.height,ne.depth,0,xe,Ie,ne.data);else if(T.isFramebufferTexture){if(we)if(de)t.texStorage2D(s.TEXTURE_2D,Xe,F,ne.width,ne.height);else{let ce=ne.width,et=ne.height;for(let ze=0;ze<Xe;ze++)t.texImage2D(s.TEXTURE_2D,ze,F,ce,et,0,xe,Ie,null),ce>>=1,et>>=1}}else if(T.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){const ce=s.canvas;if(ce.getAttribute("content")!=="drawable"&&ce.setAttribute("content","drawable"),ne.hasAttribute("drawable")||ne.setAttribute("drawable",""),ne.parentNode!==ce){ce.appendChild(ne),d.add(T),ce.onpaint=tt=>{const kt=tt.changedElements;for(const yn of d)kt.includes(yn.image)&&(yn.needsUpdate=!0)},ce.requestPaint();return}let et;try{et=ce.getElementImageDefaultSize(ne)}catch(tt){if(tt.name!=="InvalidStateError")throw tt;ce.requestPaint();return}const ze=Math.ceil(et.width),Ae=Math.ceil(et.height);if(ze===0||Ae===0)return;(we||N.__width!==ze||N.__height!==Ae)&&(t.texImage2D(s.TEXTURE_2D,0,s.RGBA8,ze,Ae,0,s.RGBA,s.UNSIGNED_BYTE,null),N.__width=ze,N.__height=Ae),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,ne,{width:ze,height:Ae}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(le.length>0){if(de&&we){const ce=Ye(le[0]);t.texStorage2D(s.TEXTURE_2D,Xe,F,ce.width,ce.height)}for(let ce=0,et=le.length;ce<et;ce++)ee=le[ce],de?Te&&t.texSubImage2D(s.TEXTURE_2D,ce,0,0,xe,Ie,ee):t.texImage2D(s.TEXTURE_2D,ce,F,xe,Ie,ee);T.generateMipmaps=!1}else if(de){if(we){const ce=Ye(ne);t.texStorage2D(s.TEXTURE_2D,Xe,F,ce.width,ce.height)}Te&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,xe,Ie,ne)}else t.texImage2D(s.TEXTURE_2D,0,F,xe,Ie,ne);y(T)&&T.mipmapsAutoUpdate===!0&&M(oe),ve.__version=me.version,T.onUpdate&&T.onUpdate(T)}N.__version=T.version}function Pe(N,T,j){if(T.image.length!==6)return;const oe=dt(N,T),se=T.source;t.bindTexture(s.TEXTURE_CUBE_MAP,N.__webglTexture,s.TEXTURE0+j);const me=n.get(se);if(se.version!==me.__version||oe===!0){t.activeTexture(s.TEXTURE0+j);const ve=ut.getPrimaries(ut.workingColorSpace),te=T.colorSpace===$n?null:ut.getPrimaries(T.colorSpace),ne=T.colorSpace===$n||ve===te?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ne);const xe=T.isCompressedTexture||T.image[0].isCompressedTexture,Ie=T.image[0]&&T.image[0].isDataTexture,F=[];for(let Ae=0;Ae<6;Ae++)!xe&&!Ie?F[Ae]=_(T.image[Ae],!0,i.maxCubemapSize):F[Ae]=Ie?T.image[Ae].image:T.image[Ae],F[Ae]=We(T,F[Ae]);const ee=F[0],le=r.convert(T.format,T.colorSpace),de=r.convert(T.type);let we=w(T.internalFormat,le,de,T.normalized,T.colorSpace);const Te=T.isVideoTexture!==!0,Xe=me.__version===void 0||oe===!0,ce=se.dataReady;let et=S(T,ee);it(s.TEXTURE_CUBE_MAP,T);let ze;if(T.isDepthTexture){if(we=v(T.format===Yn,T.type),Xe)if(Te)t.texStorage2D(s.TEXTURE_CUBE_MAP,1,we,ee.width,ee.height);else for(let Ae=0;Ae<6;Ae++)t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,we,ee.width,ee.height,0,le,de,null)}else if(xe){Te&&Xe&&t.texStorage2D(s.TEXTURE_CUBE_MAP,et,we,ee.width,ee.height);for(let Ae=0;Ae<6;Ae++){ze=F[Ae].mipmaps;for(let tt=0;tt<ze.length;tt++){const kt=ze[tt];T.format!==On?le!==null?Te?ce&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,tt,0,0,kt.width,kt.height,le,kt.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,tt,we,kt.width,kt.height,0,kt.data):$e("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Te?ce&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,tt,0,0,kt.width,kt.height,le,de,kt.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,tt,we,kt.width,kt.height,0,le,de,kt.data)}}}else{if(ze=T.mipmaps,Te&&Xe){ze.length>0&&et++;const Ae=Ye(F[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,et,we,Ae.width,Ae.height)}for(let Ae=0;Ae<6;Ae++)if(Ie){Te?ce&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,F[Ae].width,F[Ae].height,le,de,F[Ae].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,we,F[Ae].width,F[Ae].height,0,le,de,F[Ae].data);for(let tt=0;tt<ze.length;tt++){const yn=ze[tt].image[Ae].image;Te?ce&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,tt+1,0,0,yn.width,yn.height,le,de,yn.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,tt+1,we,yn.width,yn.height,0,le,de,yn.data)}}else{Te?ce&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,le,de,F[Ae]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,we,le,de,F[Ae]);for(let tt=0;tt<ze.length;tt++){const kt=ze[tt];Te?ce&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,tt+1,0,0,le,de,kt.image[Ae]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,tt+1,we,le,de,kt.image[Ae])}}}y(T)&&T.mipmapsAutoUpdate===!0&&M(s.TEXTURE_CUBE_MAP),me.__version=se.version,T.onUpdate&&T.onUpdate(T)}N.__version=T.version}function ye(N,T,j,oe,se,me){const ve=r.convert(j.format,j.colorSpace),te=r.convert(j.type),ne=w(j.internalFormat,ve,te,j.normalized,j.colorSpace),xe=n.get(T),Ie=n.get(j);if(Ie.__renderTarget=T,!xe.__hasExternalTextures){const F=Math.max(1,T.width>>me),ee=Math.max(1,T.height>>me);se===s.TEXTURE_3D||se===s.TEXTURE_2D_ARRAY?t.texImage3D(se,me,ne,F,ee,T.depth,0,ve,te,null):t.texImage2D(se,me,ne,F,ee,0,ve,te,null)}t.bindFramebuffer(s.FRAMEBUFFER,N),pe(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,oe,se,Ie.__webglTexture,0,St(T)):(se===s.TEXTURE_2D||se>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&se<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,oe,se,Ie.__webglTexture,me),t.bindFramebuffer(s.FRAMEBUFFER,null)}function Je(N,T,j){if(s.bindRenderbuffer(s.RENDERBUFFER,N),T.depthBuffer){const oe=T.depthTexture,se=oe&&oe.isDepthTexture?oe.type:null,me=v(T.stencilBuffer,se),ve=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;pe(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,St(T),me,T.width,T.height):j?s.renderbufferStorageMultisample(s.RENDERBUFFER,St(T),me,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,me,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ve,s.RENDERBUFFER,N)}else{const oe=T.textures;for(let se=0;se<oe.length;se++){const me=oe[se],ve=r.convert(me.format,me.colorSpace),te=r.convert(me.type),ne=w(me.internalFormat,ve,te,me.normalized,me.colorSpace);pe(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,St(T),ne,T.width,T.height):j?s.renderbufferStorageMultisample(s.RENDERBUFFER,St(T),ne,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,ne,T.width,T.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function ke(N,T,j){const oe=T.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(s.FRAMEBUFFER,N),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const se=n.get(T.depthTexture);se.__renderTarget=T;const me=oe?T.depthTexture.image[0]:T.depthTexture.image;(!se.__webglTexture||me.width!==T.width||me.height!==T.height)&&(me.width=T.width,me.height=T.height,T.depthTexture.needsUpdate=!0),oe?Ee(T.depthTexture,0):be(T.depthTexture,0);const ve=se.__webglTexture,te=St(T),ne=oe?s.TEXTURE_CUBE_MAP_POSITIVE_X+j:s.TEXTURE_2D,xe=T.depthTexture.format===Yn?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(T.depthTexture.format===ni)pe(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,xe,ne,ve,0,te):s.framebufferTexture2D(s.FRAMEBUFFER,xe,ne,ve,0);else if(T.depthTexture.format===Yn)pe(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,xe,ne,ve,0,te):s.framebufferTexture2D(s.FRAMEBUFFER,xe,ne,ve,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function at(N){const T=n.get(N),j=N.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==N.depthTexture){const oe=N.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),oe){const se=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,oe.removeEventListener("dispose",se)};oe.addEventListener("dispose",se),T.__depthDisposeCallback=se}T.__boundDepthTexture=oe}if(N.depthTexture&&!T.__autoAllocateDepthBuffer)if(j)for(let oe=0;oe<6;oe++)ke(T.__webglFramebuffer[oe],N,oe);else N.texture.mipmaps.length>0?ke(T.__webglFramebuffer[0],N,0):ke(T.__webglFramebuffer,N,0);else if(j){T.__webglDepthbuffer=[];for(let oe=0;oe<6;oe++)if(t.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[oe]),T.__webglDepthbuffer[oe]===void 0)T.__webglDepthbuffer[oe]=s.createRenderbuffer(),Je(T.__webglDepthbuffer[oe],N,!1);else{const se=N.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,me=T.__webglDepthbuffer[oe];s.bindRenderbuffer(s.RENDERBUFFER,me),s.framebufferRenderbuffer(s.FRAMEBUFFER,se,s.RENDERBUFFER,me)}}else if(N.texture.mipmaps.length>0?t.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=s.createRenderbuffer(),Je(T.__webglDepthbuffer,N,!1);else{const se=N.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,me=T.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,me),s.framebufferRenderbuffer(s.FRAMEBUFFER,se,s.RENDERBUFFER,me)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function ct(N,T,j){const oe=n.get(N);T!==void 0&&ye(oe.__webglFramebuffer,N,N.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),j!==void 0&&at(N)}function gt(N){const T=N.texture,j=n.get(N),oe=n.get(T);N.addEventListener("dispose",O),L(N);const se=N.textures,me=N.isWebGLCubeRenderTarget===!0,ve=se.length>1;if(ve||(oe.__webglTexture===void 0&&(oe.__webglTexture=s.createTexture()),oe.__version=T.version,a.memory.textures++),me){j.__webglFramebuffer=[];for(let te=0;te<6;te++)if(T.mipmaps.length>0){j.__webglFramebuffer[te]=[];for(let ne=0;ne<T.mipmaps.length;ne++)j.__webglFramebuffer[te][ne]=s.createFramebuffer()}else j.__webglFramebuffer[te]=s.createFramebuffer()}else{if(T.mipmaps.length>0){j.__webglFramebuffer=[];for(let te=0;te<T.mipmaps.length;te++)j.__webglFramebuffer[te]=s.createFramebuffer()}else j.__webglFramebuffer=s.createFramebuffer();if(ve)for(let te=0,ne=se.length;te<ne;te++){const xe=n.get(se[te]);xe.__webglTexture===void 0&&(xe.__webglTexture=s.createTexture(),a.memory.textures++)}if(N.samples>0&&pe(N)===!1){j.__webglMultisampledFramebuffer=s.createFramebuffer(),j.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,j.__webglMultisampledFramebuffer);for(let te=0;te<se.length;te++){const ne=se[te];j.__webglColorRenderbuffer[te]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,j.__webglColorRenderbuffer[te]);const xe=r.convert(ne.format,ne.colorSpace),Ie=r.convert(ne.type),F=w(ne.internalFormat,xe,Ie,ne.normalized,ne.colorSpace,N.isXRRenderTarget===!0),ee=St(N);s.renderbufferStorageMultisample(s.RENDERBUFFER,ee,F,N.width,N.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+te,s.RENDERBUFFER,j.__webglColorRenderbuffer[te])}s.bindRenderbuffer(s.RENDERBUFFER,null),N.depthBuffer&&(j.__webglDepthRenderbuffer=s.createRenderbuffer(),Je(j.__webglDepthRenderbuffer,N,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(me){t.bindTexture(s.TEXTURE_CUBE_MAP,oe.__webglTexture),it(s.TEXTURE_CUBE_MAP,T);for(let te=0;te<6;te++)if(T.mipmaps.length>0)for(let ne=0;ne<T.mipmaps.length;ne++)ye(j.__webglFramebuffer[te][ne],N,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+te,ne);else ye(j.__webglFramebuffer[te],N,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+te,0);y(T)?M(s.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}else if(ve){for(let te=0,ne=se.length;te<ne;te++){const xe=se[te],Ie=n.get(xe);let F=s.TEXTURE_2D;(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(F=N.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(F,Ie.__webglTexture),it(F,xe),ye(j.__webglFramebuffer,N,xe,s.COLOR_ATTACHMENT0+te,F,0),y(xe)&&M(F)}t.unbindTexture()}else{let te=s.TEXTURE_2D;if((N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(te=N.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(te,oe.__webglTexture),it(te,T),T.mipmaps.length>0)for(let ne=0;ne<T.mipmaps.length;ne++)ye(j.__webglFramebuffer[ne],N,T,s.COLOR_ATTACHMENT0,te,ne);else ye(j.__webglFramebuffer,N,T,s.COLOR_ATTACHMENT0,te,0);y(T)?M(te):T.mipmaps.length>0&&s.texParameteri(te,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}N.depthBuffer&&at(N)}function V(N){const T=N.textures;for(let j=0,oe=T.length;j<oe;j++){const se=T[j];if(y(se)&&se.mipmapsAutoUpdate===!0){const me=E(N),ve=n.get(se).__webglTexture;t.bindTexture(me,ve),M(me),t.unbindTexture()}}}const zt=[];function ot(N){if(N.samples>0){if(pe(N)===!1){const T=N.textures,j=N.width,oe=N.height;let se=s.COLOR_BUFFER_BIT;const me=N.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ve=n.get(N),te=T.length>1;if(te)for(let xe=0;xe<T.length;xe++)t.bindFramebuffer(s.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+xe,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,ve.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+xe,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,ve.__webglMultisampledFramebuffer),N.texture.mipmaps.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ve.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ve.__webglFramebuffer);for(let xe=0;xe<T.length;xe++){if(N.resolveDepthBuffer&&(N.depthBuffer&&(se|=s.DEPTH_BUFFER_BIT),N.stencilBuffer&&N.resolveStencilBuffer&&(se|=s.STENCIL_BUFFER_BIT)),te){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ve.__webglColorRenderbuffer[xe]);const Ie=n.get(T[xe]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Ie,0)}s.blitFramebuffer(0,0,j,oe,0,0,j,oe,se,s.NEAREST),c===!0&&(zt.length=0,zt.push(s.COLOR_ATTACHMENT0+xe),N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&zt.push(me),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,zt))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),te)for(let xe=0;xe<T.length;xe++){t.bindFramebuffer(s.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+xe,s.RENDERBUFFER,ve.__webglColorRenderbuffer[xe]);const Ie=n.get(T[xe]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,ve.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+xe,s.TEXTURE_2D,Ie,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ve.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&c){const T=N.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[T])}}}function St(N){return Math.min(i.maxSamples,N.samples)}function pe(N){const T=n.get(N);return N.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Lt(N){const T=a.render.frame;u.get(N)!==T&&(u.set(N,T),N.update())}function We(N,T){const j=N.colorSpace,oe=N.format,se=N.type;return N.isCompressedTexture===!0||N.isVideoTexture===!0||j!==va&&j!==$n&&(ut.getTransfer(j)===Mt?(oe!==On||se!==fn)&&$e("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):mt("WebGLTextures: Unsupported texture color space:",j)),T}function Ye(N){return typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement?(l.width=N.naturalWidth||N.width,l.height=N.naturalHeight||N.height):typeof VideoFrame<"u"&&N instanceof VideoFrame?(l.width=N.displayWidth,l.height=N.displayHeight):(l.width=N.width,l.height=N.height),l}this.allocateTextureUnit=he,this.resetTextureUnits=ie,this.getTextureUnits=ue,this.setTextureUnits=W,this.setTexture2D=be,this.setTexture2DArray=Ne,this.setTexture3D=Ge,this.setTextureCube=Ee,this.rebindTextures=ct,this.setupRenderTarget=gt,this.updateRenderTargetMipmap=V,this.updateMultisampleRenderTarget=ot,this.setupDepthRenderbuffer=at,this.setupFrameBufferTexture=ye,this.useMultisampledRTT=pe,this.dispose=P}function vv(s,e){function t(n,i=$n){let r;const a=ut.getTransfer(i);if(n===fn)return s.UNSIGNED_BYTE;if(n===Pl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Nl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===uu)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===du)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===cu)return s.BYTE;if(n===hu)return s.SHORT;if(n===tr)return s.UNSIGNED_SHORT;if(n===Cl)return s.INT;if(n===Bn)return s.UNSIGNED_INT;if(n===pn)return s.FLOAT;if(n===on)return s.HALF_FLOAT;if(n===fu)return s.ALPHA;if(n===pu)return s.RGB;if(n===On)return s.RGBA;if(n===ni)return s.DEPTH_COMPONENT;if(n===Yn)return s.DEPTH_STENCIL;if(n===Ca)return s.RED;if(n===Ll)return s.RED_INTEGER;if(n===Fi)return s.RG;if(n===Il)return s.RG_INTEGER;if(n===Dl)return s.RGBA_INTEGER;if(n===ia||n===sa||n===ra||n===aa)if(a===Mt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ia)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ra)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===aa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ia)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===sa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ra)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===aa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Uo||n===Fo||n===zo||n===ko)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Uo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Fo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===zo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ko)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Oo||n===Bo||n===Go||n===Ho||n===Vo||n===ma||n===Wo)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Oo||n===Bo)return a===Mt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Go)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ho)return r.COMPRESSED_R11_EAC;if(n===Vo)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ma)return r.COMPRESSED_RG11_EAC;if(n===Wo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Xo||n===qo||n===jo||n===Yo||n===$o||n===Ko||n===Zo||n===Jo||n===Qo||n===el||n===tl||n===nl||n===il||n===sl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Xo)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===qo)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===jo)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Yo)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===$o)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ko)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Zo)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Jo)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Qo)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===el)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===tl)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===nl)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===il)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===sl)return a===Mt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===rl||n===al||n===ol)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===rl)return a===Mt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===al)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ol)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ll||n===cl||n===ga||n===hl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===ll)return r.COMPRESSED_RED_RGTC1_EXT;if(n===cl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ga)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===hl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===xs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}const _v=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Mv=`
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

}`;class yv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new Lu(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new an({vertexShader:_v,fragmentShader:Mv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Se(new kn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Sv extends Oi{constructor(e,t){super();const n=this;let i=null,r=1,a=null,o="local-floor",c=1,l=null,u=null,d=null,h=null,f=null,p=null;const g=typeof XRWebGLBinding<"u",m=new yv,x={},_=t.getContextAttributes();let y=null,M=null;const E=[],w=[],v=new re;let S=null,L=null;const C=new cn;C.viewport=new Pt;const D=new cn;D.viewport=new Pt;const O=[C,D],I=new Rp;let U=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let be=E[K];return be===void 0&&(be=new Za,E[K]=be),be.getTargetRaySpace()},this.getControllerGrip=function(K){let be=E[K];return be===void 0&&(be=new Za,E[K]=be),be.getGripSpace()},this.getHand=function(K){let be=E[K];return be===void 0&&(be=new Za,E[K]=be),be.getHandSpace()};function B(K){const be=w.indexOf(K.inputSource);if(be===-1)return;const Ne=E[be];Ne!==void 0&&(Ne.update(K.inputSource,K.frame,l||a),Ne.dispatchEvent({type:K.type,data:K.inputSource}))}function G(){i.removeEventListener("select",B),i.removeEventListener("selectstart",B),i.removeEventListener("selectend",B),i.removeEventListener("squeeze",B),i.removeEventListener("squeezestart",B),i.removeEventListener("squeezeend",B),i.removeEventListener("end",G),i.removeEventListener("inputsourceschange",q);for(let K=0;K<E.length;K++){const be=w[K];be!==null&&(w[K]=null,E[K].disconnect(be))}U=null,P=null,m.reset();for(const K in x)delete x[K];if(e.setRenderTarget(y),f=null,h=null,d=null,i=null,M=null,he.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(v.width,v.height,!1),L!==null){const K=L.camera;K.fov=L.fov,K.zoom=L.zoom,K.updateProjectionMatrix(),L=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&$e("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,n.isPresenting===!0&&$e("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(K){l=K},this.getBaseLayer=function(){return h!==null?h:f},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(i,t)),d},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(K){if(i=K,i!==null){if(y=e.getRenderTarget(),i.addEventListener("select",B),i.addEventListener("selectstart",B),i.addEventListener("selectend",B),i.addEventListener("squeeze",B),i.addEventListener("squeezestart",B),i.addEventListener("squeezeend",B),i.addEventListener("end",G),i.addEventListener("inputsourceschange",q),_.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(v),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ne=null,Ge=null,Ee=null;_.depth&&(Ee=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ne=_.stencil?Yn:ni,Ge=_.stencil?xs:Bn);const He={colorFormat:t.RGBA8,depthFormat:Ee,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(He),i.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),M=new ln(h.textureWidth,h.textureHeight,{format:On,type:fn,depthTexture:new _s(h.textureWidth,h.textureHeight,Ge,void 0,void 0,void 0,void 0,void 0,void 0,Ne),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{const Ne={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,t,Ne),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new ln(f.framebufferWidth,f.framebufferHeight,{format:On,type:fn,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await i.requestReferenceSpace(o),he.setContext(i),he.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function q(K){for(let be=0;be<K.removed.length;be++){const Ne=K.removed[be],Ge=w.indexOf(Ne);Ge>=0&&(w[Ge]=null,E[Ge].disconnect(Ne))}for(let be=0;be<K.added.length;be++){const Ne=K.added[be];let Ge=w.indexOf(Ne);if(Ge===-1){for(let He=0;He<E.length;He++)if(He>=w.length){w.push(Ne),Ge=He;break}else if(w[He]===null){w[He]=Ne,Ge=He;break}if(Ge===-1)break}const Ee=E[Ge];Ee&&Ee.connect(Ne)}}function X(K,be){be===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(be.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(i===null)return;let be=K.near,Ne=K.far;m.texture!==null&&(m.depthNear>0&&(be=m.depthNear),m.depthFar>0&&(Ne=m.depthFar)),I.near=D.near=C.near=be,I.far=D.far=C.far=Ne,(U!==I.near||P!==I.far)&&(i.updateRenderState({depthNear:I.near,depthFar:I.far}),U=I.near,P=I.far),I.layers.mask=K.layers.mask|6,C.layers.mask=I.layers.mask&-5,D.layers.mask=I.layers.mask&-3;const Ge=K.parent,Ee=I.cameras;X(I,Ge);for(let He=0;He<Ee.length;He++)X(Ee[He],Ge);I.projectionMatrix.copy(C.projectionMatrix),I.projectionMatrixInverse.copy(C.projectionMatrixInverse),L===null&&K.isPerspectiveCamera&&(L={camera:K,fov:K.fov,zoom:K.zoom}),ie(K,I,Ge)};function ie(K,be,Ne){Ne===null?K.matrix.copy(be.matrixWorld):(K.matrix.copy(Ne.matrixWorld),K.matrix.invert(),K.matrix.multiply(be.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(be.projectionMatrix),K.projectionMatrixInverse.copy(be.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=ul*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return I},this.getFoveation=function(){if(!(h===null&&f===null))return c},this.setFoveation=function(K){c=K,h!==null&&(h.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(I)},this.getCameraTexture=function(K){return x[K]};let ue=null;function W(K,be){if(u=be.getViewerPose(l||a),p=be,u!==null){const Ne=u.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let Ge=!1;Ne.length!==I.cameras.length&&(I.cameras.length=0,Ge=!0);for(let Ve=0;Ve<Ne.length;Ve++){const it=Ne[Ve];let dt=null;if(f!==null)dt=f.getViewport(it);else{const ge=d.getViewSubImage(h,it);dt=ge.viewport,Ve===0&&(e.setRenderTargetTextures(M,ge.colorTexture,ge.depthStencilTexture),e.setRenderTarget(M))}let ae=O[Ve];ae===void 0&&(ae=new cn,ae.layers.enable(Ve),ae.viewport=new Pt,O[Ve]=ae),ae.matrix.fromArray(it.transform.matrix),ae.matrix.decompose(ae.position,ae.quaternion,ae.scale),ae.projectionMatrix.fromArray(it.projectionMatrix),ae.projectionMatrixInverse.copy(ae.projectionMatrix).invert(),ae.viewport.set(dt.x,dt.y,dt.width,dt.height),Ve===0&&(I.matrix.copy(ae.matrix),I.matrix.decompose(I.position,I.quaternion,I.scale)),Ge===!0&&I.cameras.push(ae)}const Ee=i.enabledFeatures;if(Ee&&Ee.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&g){d=n.getBinding();const Ve=d.getDepthInformation(Ne[0]);Ve&&Ve.isValid&&Ve.texture&&m.init(Ve,i.renderState)}if(Ee&&Ee.includes("camera-access")&&g){e.state.unbindTexture(),d=n.getBinding();for(let Ve=0;Ve<Ne.length;Ve++){const it=Ne[Ve].camera;if(it){let dt=x[it];dt||(dt=new Lu,x[it]=dt);const ae=d.getCameraImage(it);dt.sourceTexture=ae}}}}for(let Ne=0;Ne<E.length;Ne++){const Ge=w[Ne],Ee=E[Ne];Ge!==null&&Ee!==void 0&&Ee.update(Ge,be,l||a)}ue&&ue(K,be),be.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:be}),p=null}const he=new Xu;he.setAnimationLoop(W),this.setAnimationLoop=function(K){ue=K},this.dispose=function(){}}}const bv=new _t,nd=new Ze;nd.set(-1,0,0,0,1,0,0,0,1);function wv(s,e){function t(m,x){m.matrixAutoUpdate===!0&&m.updateMatrix(),x.value.copy(m.matrix)}function n(m,x){x.color.getRGB(m.fogColor.value,Bu(s)),x.isFog?(m.fogNear.value=x.near,m.fogFar.value=x.far):x.isFogExp2&&(m.fogDensity.value=x.density)}function i(m,x,_,y,M){x.isNodeMaterial?x.uniformsNeedUpdate=!1:x.isMeshBasicMaterial?r(m,x):x.isMeshLambertMaterial?(r(m,x),x.envMap&&(m.envMapIntensity.value=x.envMapIntensity)):x.isMeshToonMaterial?(r(m,x),d(m,x)):x.isMeshPhongMaterial?(r(m,x),u(m,x),x.envMap&&(m.envMapIntensity.value=x.envMapIntensity)):x.isMeshStandardMaterial?(r(m,x),h(m,x),x.isMeshPhysicalMaterial&&f(m,x,M)):x.isMeshMatcapMaterial?(r(m,x),p(m,x)):x.isMeshDepthMaterial?r(m,x):x.isMeshDistanceMaterial?(r(m,x),g(m,x)):x.isMeshNormalMaterial?r(m,x):x.isLineBasicMaterial?(a(m,x),x.isLineDashedMaterial&&o(m,x)):x.isPointsMaterial?c(m,x,_,y):x.isSpriteMaterial?l(m,x):x.isShadowMaterial?(m.color.value.copy(x.color),m.opacity.value=x.opacity):x.isShaderMaterial&&(x.uniformsNeedUpdate=!1)}function r(m,x){m.opacity.value=x.opacity,x.color&&m.diffuse.value.copy(x.color),x.emissive&&m.emissive.value.copy(x.emissive).multiplyScalar(x.emissiveIntensity),x.map&&(m.map.value=x.map,t(x.map,m.mapTransform)),x.alphaMap&&(m.alphaMap.value=x.alphaMap,t(x.alphaMap,m.alphaMapTransform)),x.bumpMap&&(m.bumpMap.value=x.bumpMap,t(x.bumpMap,m.bumpMapTransform),m.bumpScale.value=x.bumpScale,x.side===jt&&(m.bumpScale.value*=-1)),x.normalMap&&(m.normalMap.value=x.normalMap,t(x.normalMap,m.normalMapTransform),m.normalScale.value.copy(x.normalScale),x.side===jt&&m.normalScale.value.negate()),x.displacementMap&&(m.displacementMap.value=x.displacementMap,t(x.displacementMap,m.displacementMapTransform),m.displacementScale.value=x.displacementScale,m.displacementBias.value=x.displacementBias),x.emissiveMap&&(m.emissiveMap.value=x.emissiveMap,t(x.emissiveMap,m.emissiveMapTransform)),x.specularMap&&(m.specularMap.value=x.specularMap,t(x.specularMap,m.specularMapTransform)),x.alphaTest>0&&(m.alphaTest.value=x.alphaTest);const _=e.get(x),y=_.envMap,M=_.envMapRotation;y&&(m.envMap.value=y,m.envMapRotation.value.setFromMatrix4(bv.makeRotationFromEuler(M)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(nd),m.reflectivity.value=x.reflectivity,m.ior.value=x.ior,m.refractionRatio.value=x.refractionRatio),x.lightMap&&(m.lightMap.value=x.lightMap,m.lightMapIntensity.value=x.lightMapIntensity,t(x.lightMap,m.lightMapTransform)),x.aoMap&&(m.aoMap.value=x.aoMap,m.aoMapIntensity.value=x.aoMapIntensity,t(x.aoMap,m.aoMapTransform))}function a(m,x){m.diffuse.value.copy(x.color),m.opacity.value=x.opacity,x.map&&(m.map.value=x.map,t(x.map,m.mapTransform))}function o(m,x){m.dashSize.value=x.dashSize,m.totalSize.value=x.dashSize+x.gapSize,m.scale.value=x.scale}function c(m,x,_,y){m.diffuse.value.copy(x.color),m.opacity.value=x.opacity,m.size.value=x.size*_,m.scale.value=y*.5,x.map&&(m.map.value=x.map,t(x.map,m.uvTransform)),x.alphaMap&&(m.alphaMap.value=x.alphaMap,t(x.alphaMap,m.alphaMapTransform)),x.alphaTest>0&&(m.alphaTest.value=x.alphaTest)}function l(m,x){m.diffuse.value.copy(x.color),m.opacity.value=x.opacity,m.rotation.value=x.rotation,x.map&&(m.map.value=x.map,t(x.map,m.mapTransform)),x.alphaMap&&(m.alphaMap.value=x.alphaMap,t(x.alphaMap,m.alphaMapTransform)),x.alphaTest>0&&(m.alphaTest.value=x.alphaTest)}function u(m,x){m.specular.value.copy(x.specular),m.shininess.value=Math.max(x.shininess,1e-4)}function d(m,x){x.gradientMap&&(m.gradientMap.value=x.gradientMap)}function h(m,x){m.metalness.value=x.metalness,x.metalnessMap&&(m.metalnessMap.value=x.metalnessMap,t(x.metalnessMap,m.metalnessMapTransform)),m.roughness.value=x.roughness,x.roughnessMap&&(m.roughnessMap.value=x.roughnessMap,t(x.roughnessMap,m.roughnessMapTransform)),x.envMap&&(m.envMapIntensity.value=x.envMapIntensity)}function f(m,x,_){m.ior.value=x.ior,x.diffuseRoughness>0&&(m.diffuseRoughness.value=x.diffuseRoughness,x.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=x.diffuseRoughnessMap,t(x.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),x.sheen>0&&(m.sheenColor.value.copy(x.sheenColor).multiplyScalar(x.sheen),m.sheenRoughness.value=x.sheenRoughness,x.sheenColorMap&&(m.sheenColorMap.value=x.sheenColorMap,t(x.sheenColorMap,m.sheenColorMapTransform)),x.sheenRoughnessMap&&(m.sheenRoughnessMap.value=x.sheenRoughnessMap,t(x.sheenRoughnessMap,m.sheenRoughnessMapTransform))),x.clearcoat>0&&(m.clearcoat.value=x.clearcoat,m.clearcoatRoughness.value=x.clearcoatRoughness,x.clearcoatMap&&(m.clearcoatMap.value=x.clearcoatMap,t(x.clearcoatMap,m.clearcoatMapTransform)),x.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=x.clearcoatRoughnessMap,t(x.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),x.clearcoatNormalMap&&(m.clearcoatNormalMap.value=x.clearcoatNormalMap,t(x.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(x.clearcoatNormalScale),x.side===jt&&m.clearcoatNormalScale.value.negate())),x.dispersion>0&&(m.dispersion.value=x.dispersion),x.retroreflectivity>0&&(m.retroreflectivity.value=x.retroreflectivity),x.iridescence>0&&(m.iridescence.value=x.iridescence,m.iridescenceIOR.value=x.iridescenceIOR,m.iridescenceThicknessMinimum.value=x.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=x.iridescenceThicknessMaximum,x.iridescenceMap&&(m.iridescenceMap.value=x.iridescenceMap,t(x.iridescenceMap,m.iridescenceMapTransform)),x.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=x.iridescenceThicknessMap,t(x.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),x.transmission>0&&(m.transmission.value=x.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),x.transmissionMap&&(m.transmissionMap.value=x.transmissionMap,t(x.transmissionMap,m.transmissionMapTransform)),m.thickness.value=x.thickness,x.thicknessMap&&(m.thicknessMap.value=x.thicknessMap,t(x.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=x.attenuationDistance,m.attenuationColor.value.copy(x.attenuationColor)),x.anisotropy>0&&(m.anisotropyVector.value.set(x.anisotropy*Math.cos(x.anisotropyRotation),x.anisotropy*Math.sin(x.anisotropyRotation)),x.anisotropyMap&&(m.anisotropyMap.value=x.anisotropyMap,t(x.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=x.specularIntensity,m.specularColor.value.copy(x.specularColor),x.specularColorMap&&(m.specularColorMap.value=x.specularColorMap,t(x.specularColorMap,m.specularColorMapTransform)),x.specularIntensityMap&&(m.specularIntensityMap.value=x.specularIntensityMap,t(x.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,x){x.matcap&&(m.matcap.value=x.matcap)}function g(m,x){const _=e.get(x).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Ev(s,e,t,n){let i={},r={};function a(_,y){const M=y.program;n.uniformBlockBinding(_,M,i[_.id])}function o(_,y){let M=i[_.id];M===void 0&&(p(_),M=c(_),i[_.id]=M,_.addEventListener("dispose",m));const E=y.program;n.updateUBOMapping(_,E);const w=e.render.frame;r[_.id]!==w&&(l(_),r[_.id]=w)}function c(_){const y=s.createBuffer(),M=_.__size,E=_.usage;return s.bindBuffer(s.UNIFORM_BUFFER,y),s.bufferData(s.UNIFORM_BUFFER,M,E),s.bindBuffer(s.UNIFORM_BUFFER,null),y}function l(_){const y=i[_.id],M=_.uniforms,E=_.__cache;s.bindBuffer(s.UNIFORM_BUFFER,y);for(let w=0,v=M.length;w<v;w++){const S=M[w];if(Array.isArray(S))for(let L=0,C=S.length;L<C;L++)u(S[L],w,L,E);else u(S,w,0,E)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function u(_,y,M,E){if(h(_,y,M,E)===!0){const w=_.__offset,v=_.value;if(Array.isArray(v)){let S=0;for(let L=0;L<v.length;L++){const C=v[L],D=g(C,!0);d(C,_.__data,S),S+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else d(v,_.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,w,_.__data)}}function d(_,y,M){typeof _=="number"||typeof _=="boolean"?y[M]=_:_.isMatrix3?(y[M]=_.elements[0],y[M+1]=_.elements[1],y[M+2]=_.elements[2],y[M+3]=0,y[M+4]=_.elements[3],y[M+5]=_.elements[4],y[M+6]=_.elements[5],y[M+7]=0,y[M+8]=_.elements[6],y[M+9]=_.elements[7],y[M+10]=_.elements[8],y[M+11]=0):ArrayBuffer.isView(_)?y.set(_.subarray(0,y.length-M),M):_.toArray(y,M)}function h(_,y,M,E){const w=_.value,v=y+"_"+M;if(Array.isArray(w)){E[v]===void 0&&(E[v]=[]);const S=E[v];let L=!1;for(let C=0;C<w.length;C++)f(w[C],S,C)===!0&&(L=!0);return L}return f(w,E,v)}function f(_,y,M){if(y[M]===void 0)return typeof _=="number"||typeof _=="boolean"?y[M]=_:ArrayBuffer.isView(_)?y[M]=_.slice():y[M]=_.clone(),!0;{const E=y[M];if(typeof _=="number"||typeof _=="boolean"){if(E!==_)return y[M]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(E.equals(_)===!1)return E.copy(_),!0}}return!1}function p(_){const y=_.uniforms;let M=0;const E=16;for(let v=0,S=y.length;v<S;v++){const L=Array.isArray(y[v])?y[v]:[y[v]];for(let C=0,D=L.length;C<D;C++){const O=L[C],I=Array.isArray(O.value)?O.value:[O.value],U=Array.isArray(y[v])||Array.isArray(O.value);let P=M;for(let G=0,q=I.length;G<q;G++){const X=I[G],ie=g(X,U),ue=M%E,W=ue%ie.boundary,he=ue+W;M+=W,he!==0&&E-he<ie.storage&&(M+=E-he),G===0&&(P=M),M+=ie.storage}const B=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new B((M-P)/Float32Array.BYTES_PER_ELEMENT),O.__offset=P}}const w=M%E;return w>0&&(M+=E-w),_.__size=M,_.__cache={},this}function g(_,y){const M={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(M.boundary=4,M.storage=4):_.isVector2?(M.boundary=8,M.storage=8):_.isVector3||_.isColor?(M.boundary=16,M.storage=12):_.isVector4?(M.boundary=16,M.storage=16):_.isMatrix3?(M.boundary=16,M.storage=48):_.isMatrix4?(M.boundary=16,M.storage=64):_.isTexture?$e("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(M.boundary=16,M.storage=_.byteLength):$e("WebGLRenderer: Unsupported uniform value type.",_),y===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(_){const y=_.target;y.removeEventListener("dispose",m),s.deleteBuffer(i[y.id]),delete i[y.id],delete r[y.id]}function x(){for(const _ in i)s.deleteBuffer(i[_]);i={},r={}}return{bind:a,update:o,dispose:x}}const Tv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Un=null;function Av(){return Un===null&&(Un=new Ol(Tv,16,16,Fi,on),Un.name="DFG_LUT",Un.minFilter=rn,Un.magFilter=rn,Un.wrapS=Jn,Un.wrapT=Jn,Un.generateMipmaps=!1,Un.needsUpdate=!0),Un}class Kl{constructor(e={}){const{canvas:t=uf(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:f=fn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const g=f,m=new Set([Dl,Il,Ll]),x=new Set([fn,Bn,tr,xs,Pl,Nl]),_=new Uint32Array(4),y=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]};let E=null,w=null;const v=[],S=[];let L=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ei,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const C=this;let D=!1,O=null,I=null,U=null,P=null;this._outputColorSpace=Ft;let B=0,G=0,q=null,X=-1,ie=null;const ue=new Pt,W=new Pt;let he=null;const K=new Ke(0);let be=0,Ne=t.width,Ge=t.height,Ee=1,He=null,At=null;const Ve=new Pt(0,0,Ne,Ge),it=new Pt(0,0,Ne,Ge);let dt=!1;const ae=new ir,ge=new Bl;let fe=!1,Pe=!1;const ye=new _t,Je=new k,ke=new Pt,at={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ct=!1;function gt(){return q===null?Ee:1}let V=n;function zt(A,H){return t.getContext(A,H)}let ot,St,pe,Lt,We,Ye,N,T,j,oe,se,me,ve,te,ne,xe,Ie,F,ee,le,de,we,Te;try{const A={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${yl}`),t.addEventListener("webglcontextlost",et,!1),t.addEventListener("webglcontextrestored",ze,!1),t.addEventListener("webglcontextcreationerror",Ae,!1),V===null){const H="webgl2";if(V=zt(H,A),V===null)throw zt(H)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Xe()}catch(A){throw t.removeEventListener("webglcontextlost",et,!1),t.removeEventListener("webglcontextrestored",ze,!1),t.removeEventListener("webglcontextcreationerror",Ae,!1),mt("WebGLRenderer: "+A.message),A}function Xe(){ot=new Ng(V),ot.init(),de=new vv(V,ot),St=new Mg(V,ot,e,de),pe=new gv(V,ot),St.reversedDepthBuffer&&h&&pe.buffers.depth.setReversed(!0),I=V.createFramebuffer(),U=V.createFramebuffer(),P=V.createFramebuffer(),Lt=new Dg(V),We=new nv,Ye=new xv(V,ot,pe,We,St,de,Lt),N=new Pg(C),T=new Lp(V),we=new vg(V,T),j=new Lg(V,T,Lt,we),oe=new Fg(V,j,T,we,Lt),F=new Ug(V,St,Ye),ne=new yg(We),se=new tv(C,N,ot,St,we,ne),me=new wv(C,We),ve=new sv,te=new hv(ot),Ie=new xg(C,N,pe,oe,p,c),xe=new mv(C,oe,St),Te=new Ev(V,Lt,St,pe),ee=new _g(V,ot,Lt),le=new Ig(V,ot,Lt),Lt.programs=se.programs,C.capabilities=St,C.extensions=ot,C.properties=We,C.renderLists=ve,C.shadowMap=xe,C.state=pe,C.info=Lt}g!==fn&&(L=new kg(g,t.width,t.height,o,i,r));const ce=new Sv(C,V);this.xr=ce,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){const A=ot.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=ot.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return Ee},this.setPixelRatio=function(A){A===void 0||A===Ee||(Ee=A,this.setSize(Ne,Ge,!1))},this.getSize=function(A){return A.set(Ne,Ge)},this.setSize=function(A,H,J=!0){if(ce.isPresenting){$e("WebGLRenderer: Can't change size while VR device is presenting.");return}Ne=A,Ge=H,t.width=Math.floor(A*Ee),t.height=Math.floor(H*Ee),J===!0&&(t.style.width=A+"px",t.style.height=H+"px"),L!==null&&L.setSize(t.width,t.height),this.setViewport(0,0,A,H)},this.getDrawingBufferSize=function(A){return A.set(Ne*Ee,Ge*Ee).floor()},this.setDrawingBufferSize=function(A,H,J){Ne=A,Ge=H,Ee=J,t.width=Math.floor(A*J),t.height=Math.floor(H*J),L!==null&&L.setSize(t.width,t.height),this.setViewport(0,0,A,H)},this.setEffects=function(A){if(g===fn){mt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let H=0;H<A.length;H++)if(A[H].isOutputPass===!0){$e("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(ue)},this.getViewport=function(A){return A.copy(Ve)},this.setViewport=function(A,H,J,Y){A.isVector4?Ve.set(A.x,A.y,A.z,A.w):Ve.set(A,H,J,Y),pe.viewport(ue.copy(Ve).multiplyScalar(gt()).round())},this.getScissor=function(A){return A.copy(it)},this.setScissor=function(A,H,J,Y){A.isVector4?it.set(A.x,A.y,A.z,A.w):it.set(A,H,J,Y),pe.scissor(W.copy(it).multiplyScalar(gt()).round())},this.getScissorTest=function(){return dt},this.setScissorTest=function(A){pe.setScissorTest(dt=A)},this.setOpaqueSort=function(A){He=A},this.setTransparentSort=function(A){At=A},this.getClearColor=function(A){return A.copy(Ie.getClearColor())},this.setClearColor=function(){Ie.setClearColor(...arguments)},this.getClearAlpha=function(){return Ie.getClearAlpha()},this.setClearAlpha=function(){Ie.setClearAlpha(...arguments)},this.clear=function(A=!0,H=!0,J=!0){let Y=0;if(A){let $=!1;if(q!==null){const _e=q.texture.format;$=m.has(_e)}if($){const _e=q.texture.type,De=x.has(_e),Me=Ie.getClearColor(),Ce=Ie.getClearAlpha(),Be=Me.r,je=Me.g,ht=Me.b;De?(_[0]=Be,_[1]=je,_[2]=ht,_[3]=Ce,V.clearBufferuiv(V.COLOR,0,_)):(y[0]=Be,y[1]=je,y[2]=ht,y[3]=Ce,V.clearBufferiv(V.COLOR,0,y))}else Y|=V.COLOR_BUFFER_BIT}H&&(Y|=V.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),J&&(Y|=V.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Y!==0&&V.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),O=A},this.dispose=function(){t.removeEventListener("webglcontextlost",et,!1),t.removeEventListener("webglcontextrestored",ze,!1),t.removeEventListener("webglcontextcreationerror",Ae,!1),L!==null&&L.dispose(),Ie.dispose(),ve.dispose(),te.dispose(),Ye.dispose(),We.dispose(),N.dispose(),oe.dispose(),j.dispose(),we.dispose(),Te.dispose(),se.dispose(),ce.dispose(),ce.removeEventListener("sessionstart",ac),ce.removeEventListener("sessionend",oc),Mi.stop()};function et(A){A.preventDefault(),ya("WebGLRenderer: Context Lost."),D=!0}function ze(){ya("WebGLRenderer: Context Restored."),D=!1;const A=Lt.autoReset,H=xe.enabled,J=xe.autoUpdate,Y=xe.needsUpdate,$=xe.type;Xe(),Lt.autoReset=A,xe.enabled=H,xe.autoUpdate=J,xe.needsUpdate=Y,xe.type=$}function Ae(A){mt("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function tt(A){const H=A.target;H.removeEventListener("dispose",tt),kt(H)}function kt(A){yn(A),We.remove(A)}function yn(A){const H=We.get(A).programs;H!==void 0&&(H.forEach(function(J){se.releaseProgram(J)}),(A.isShaderMaterial||A.isNodeMaterial)&&se.releaseShaderCache(A))}this.renderBufferDirect=function(A,H,J,Y,$,_e){H===null&&(H=at);const De=$.isMesh&&$.matrixWorld.determinantAffine()<0,Me=bd(A,H,J,Y,$);pe.setMaterial(Y,De);let Ce=J.index,Be=1;if(Y.wireframe===!0){if(Ce=j.getWireframeAttribute(J),Ce===void 0)return;Be=2}const je=J.drawRange,ht=J.attributes.position;let Fe=je.start*Be,lt=(je.start+je.count)*Be;_e!==null&&(Fe=Math.max(Fe,_e.start*Be),lt=Math.min(lt,(_e.start+_e.count)*Be)),Ce!==null?(Fe=Math.max(Fe,0),lt=Math.min(lt,Ce.count)):ht!=null&&(Fe=Math.max(Fe,0),lt=Math.min(lt,ht.count));const It=lt-Fe;if(It<0||It===1/0)return;we.setup($,Y,Me,J,Ce);let wt,bt=ee;if(Ce!==null&&(wt=T.get(Ce),bt=le,bt.setIndex(wt)),$.isMesh)Y.wireframe===!0?(pe.setLineWidth(Y.wireframeLinewidth*gt()),bt.setMode(V.LINES)):bt.setMode(V.TRIANGLES);else if($.isLine){let Yt=Y.linewidth;Yt===void 0&&(Yt=1),pe.setLineWidth(Yt*gt()),$.isLineSegments?bt.setMode(V.LINES):$.isLineLoop?bt.setMode(V.LINE_LOOP):bt.setMode(V.LINE_STRIP)}else $.isPoints?bt.setMode(V.POINTS):$.isSprite&&bt.setMode(V.TRIANGLES);if($.isBatchedMesh)if(ot.get("WEBGL_multi_draw"))bt.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else{const Yt=$._multiDrawStarts,Ue=$._multiDrawCounts,tn=$._multiDrawCount,vt=Ce?T.get(Ce).bytesPerElement:1,yi=We.get(Y).currentProgram.getUniforms();for(let $t=0;$t<tn;$t++)yi.setValue(V,"_gl_DrawID",$t),bt.render(Yt[$t]/vt,Ue[$t])}else if($.isInstancedMesh)bt.renderInstances(Fe,It,$.count);else if(J.isInstancedBufferGeometry){const Yt=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,Ue=Math.min(J.instanceCount,Yt);bt.renderInstances(Fe,It,Ue)}else bt.render(Fe,It)};function rc(A,H,J,Y){O!==null&&A.isNodeMaterial&&O.setObject(Y,A),fe===!0&&ne.setState(A,J,!1),A.transparent===!0&&A.side===Pn&&A.forceSinglePass===!1?(A.side=jt,A.needsUpdate=!0,Ns(A,H,Y),A.side=Di,A.needsUpdate=!0,Ns(A,H,Y),A.side=Pn):Ns(A,H,Y)}this.compile=function(A,H,J=null){J===null&&(J=A),O!==null&&O.renderStart(A,H,J),w=te.get(J),w.init(H),S.push(w),J.traverseVisible(function($){$.isLight&&$.layers.test(H.layers)&&(w.pushLight($),$.castShadow&&w.pushShadow($))}),A!==J&&A.traverseVisible(function($){$.isLight&&$.layers.test(H.layers)&&(w.pushLight($),$.castShadow&&w.pushShadow($))}),w.setupLights(),O!==null&&O.updateLights(w.state.lightsArray),Pe=this.localClippingEnabled,fe=ne.init(this.clippingPlanes,Pe),fe===!0&&ne.setGlobalState(this.clippingPlanes,H),O!==null&&xe.render(w.state.shadowsArray,J,H);const Y=new Set;return A.traverse(function($){if(!($.isMesh||$.isPoints||$.isLine||$.isSprite))return;const _e=$.material;if(_e)if(Array.isArray(_e))for(let De=0;De<_e.length;De++){const Me=_e[De];rc(Me,J,H,$),Y.add(Me)}else rc(_e,J,H,$),Y.add(_e)}),w=S.pop(),O!==null&&O.renderEnd(),Y},this.compileAsync=function(A,H,J=null){const Y=this.compile(A,H,J);return new Promise($=>{function _e(){if(Y.forEach(function(De){const Ce=We.get(De).currentProgram;(Ce===void 0||Ce.isReady())&&Y.delete(De)}),Y.size===0){$(A);return}setTimeout(_e,10)}ot.get("KHR_parallel_shader_compile")!==null?_e():setTimeout(_e,10)})};let ka=null;function yd(A){ka&&ka(A)}function ac(){Mi.stop()}function oc(){Mi.start()}const Mi=new Xu;Mi.setAnimationLoop(yd),typeof self<"u"&&Mi.setContext(self),this.setAnimationLoop=function(A){ka=A,ce.setAnimationLoop(A),A===null?Mi.stop():Mi.start()},ce.addEventListener("sessionstart",ac),ce.addEventListener("sessionend",oc),this.render=function(A,H){if(H!==void 0&&H.isCamera!==!0){mt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;O!==null&&O.renderStart(A,H);const J=ce.enabled===!0&&ce.isPresenting===!0,Y=L!==null&&(q===null||J)&&L.begin(C,q);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),ce.enabled===!0&&ce.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(ce.cameraAutoUpdate===!0&&ce.updateCamera(H),H=ce.getCamera()),A.isScene===!0&&A.onBeforeRender(C,A,H,q),w=te.get(A,S.length),w.init(H),w.state.textureUnits=Ye.getTextureUnits(),S.push(w),ye.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),H.isArrayCamera?ge.setFromArrayCamera(H):ae.setFromProjectionMatrix(ye,Nn,H.reversedDepth),Pe=this.localClippingEnabled,fe=ne.init(this.clippingPlanes,Pe),E=ve.get(A,v.length),E.init(),v.push(E),this.info.render.frame++,ce.enabled===!0&&ce.isPresenting===!0){const De=C.xr.getDepthSensingMesh();De!==null&&Oa(De,H,-1/0,C.sortObjects)}Oa(A,H,0,C.sortObjects),E.finish(),O!==null&&O.updateLights(w.state.lightsArray),C.sortObjects===!0&&E.sort(He,At),ct=ce.enabled===!1||ce.isPresenting===!1||ce.hasDepthSensing()===!1,ct&&Ie.addToRenderList(E,A),this.info.autoReset===!0&&this.info.reset(),fe===!0&&ne.beginShadows();const $=w.state.shadowsArray;if(xe.render($,A,H),fe===!0&&ne.endShadows(),(Y&&L.hasRenderPass())===!1){const De=E.opaque,Me=E.transmissive;if(w.setupLights(),H.isArrayCamera){const Ce=H.cameras;if(Me.length>0)for(let Be=0,je=Ce.length;Be<je;Be++){const ht=Ce[Be];cc(De,Me,A,ht)}ct&&Ie.render(A);for(let Be=0,je=Ce.length;Be<je;Be++){const ht=Ce[Be];lc(E,A,ht,ht.viewport)}}else Me.length>0&&cc(De,Me,A,H),ct&&Ie.render(A),lc(E,A,H)}q!==null&&G===0&&(Ye.updateMultisampleRenderTarget(q),Ye.updateRenderTargetMipmap(q)),Y&&L.end(C),A.isScene===!0&&A.onAfterRender(C,A,H),we.resetDefaultState(),X=-1,ie=null,S.pop(),S.length>0?(w=S[S.length-1],Ye.setTextureUnits(w.state.textureUnits),fe===!0&&ne.setGlobalState(C.clippingPlanes,w.state.camera)):w=null,v.pop(),v.length>0?E=v[v.length-1]:E=null,O!==null&&O.renderEnd()};function Oa(A,H,J,Y){if(A.visible===!1)return;if(A.layers.test(H.layers)){if(A.isGroup)J=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(H);else if(A.isLight)w.pushLight(A),A.castShadow&&w.pushShadow(A);else if(A.isSprite){const De=H.isArrayCamera?ge:ae;if(!A.frustumCulled||A.intersectsFrustum(De)){Y&&ke.setFromMatrixPosition(A.matrixWorld).applyMatrix4(ye);const Me=oe.update(A),Ce=A.material;Ce.visible&&E.push(A,Me,Ce,J,ke.z,null,H)}}else if(A.isMesh||A.isLine||A.isPoints){const De=H.isArrayCamera?ge:ae;if(!A.frustumCulled||A.intersectsFrustum(De)){const Me=oe.update(A),Ce=A.material;if(Y&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),ke.copy(A.boundingSphere.center)):(Me.boundingSphere===null&&Me.computeBoundingSphere(),ke.copy(Me.boundingSphere.center)),ke.applyMatrix4(A.matrixWorld).applyMatrix4(ye)),Array.isArray(Ce)){const Be=Me.groups;for(let je=0,ht=Be.length;je<ht;je++){const Fe=Be[je],lt=Ce[Fe.materialIndex];lt&&lt.visible&&E.push(A,Me,lt,J,ke.z,Fe,H)}}else Ce.visible&&E.push(A,Me,Ce,J,ke.z,null,H)}}}const _e=A.children;for(let De=0,Me=_e.length;De<Me;De++)Oa(_e[De],H,J,Y)}function lc(A,H,J,Y){const{opaque:$,transmissive:_e,transparent:De}=A;w.setupLightsView(J),fe===!0&&ne.setGlobalState(C.clippingPlanes,J),Y&&pe.viewport(ue.copy(Y)),$.length>0&&dr($,H,J),_e.length>0&&dr(_e,H,J),De.length>0&&dr(De,H,J),pe.buffers.depth.setTest(!0),pe.buffers.depth.setMask(!0),pe.buffers.color.setMask(!0),pe.setPolygonOffset(!1)}function cc(A,H,J,Y){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[Y.id]===void 0){const Fe=ot.has("EXT_color_buffer_half_float")||ot.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[Y.id]=new ln(1,1,{generateMipmaps:!0,type:Fe?on:fn,minFilter:gs,samples:Math.max(4,St.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ut.workingColorSpace})}const _e=w.state.transmissionRenderTarget[Y.id],De=Y.viewport||ue;_e.setSize(De.z*C.transmissionResolutionScale,De.w*C.transmissionResolutionScale);const Me=C.getRenderTarget(),Ce=C.getActiveCubeFace(),Be=C.getActiveMipmapLevel();C.setRenderTarget(_e),C.getClearColor(K),be=C.getClearAlpha(),be<1&&C.setClearColor(16777215,.5),C.clear(),ct&&Ie.render(J);const je=C.toneMapping;C.toneMapping=ei;const ht=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),w.setupLightsView(Y),fe===!0&&ne.setGlobalState(C.clippingPlanes,Y),dr(A,J,Y),Ye.updateMultisampleRenderTarget(_e),Ye.updateRenderTargetMipmap(_e),ot.has("WEBGL_multisampled_render_to_texture")===!1){let Fe=!1;for(let lt=0,It=H.length;lt<It;lt++){const wt=H[lt],{object:bt,geometry:Yt,material:Ue,group:tn}=wt;if(Ue.side===Pn&&bt.layers.test(Y.layers)){const vt=Ue.side;Ue.side=jt,Ue.needsUpdate=!0,hc(bt,J,Y,Yt,Ue,tn),Ue.side=vt,Ue.needsUpdate=!0,Fe=!0}}Fe===!0&&(Ye.updateMultisampleRenderTarget(_e),Ye.updateRenderTargetMipmap(_e))}C.setRenderTarget(Me,Ce,Be),C.setClearColor(K,be),ht!==void 0&&(Y.viewport=ht),C.toneMapping=je}function dr(A,H,J){const Y=H.isScene===!0?H.overrideMaterial:null;for(let $=0,_e=A.length;$<_e;$++){const De=A[$],{object:Me,geometry:Ce,group:Be}=De;let je=De.material;je.allowOverride===!0&&Y!==null&&(je=Y),Me.layers.test(J.layers)&&hc(Me,H,J,Ce,je,Be)}}function hc(A,H,J,Y,$,_e){O!==null&&$.isNodeMaterial&&O.setObject(A,$),A.onBeforeRender(C,H,J,Y,$,_e),A.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),$.onBeforeRender(C,H,J,Y,A,_e),$.transparent===!0&&$.side===Pn&&$.forceSinglePass===!1?($.side=jt,$.needsUpdate=!0,C.renderBufferDirect(J,H,Y,$,A,_e),$.side=Di,$.needsUpdate=!0,C.renderBufferDirect(J,H,Y,$,A,_e),$.side=Pn):C.renderBufferDirect(J,H,Y,$,A,_e),A.onAfterRender(C,H,J,Y,$,_e)}function uc(A){let H=0;for(const J of A)J.texture!==null&&H++;return H}function Ns(A,H,J){H.isScene!==!0&&(H=at);const Y=We.get(A),$=w.state.lights,_e=w.state.shadowsArray,De=$.state.version,Me=se.getParameters(A,$.state,_e,H,J,w.state.lightProbeGridArray),Ce=se.getProgramCacheKey(Me);let Be=Y.programs;Y.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?H.environment:null,Y.fog=H.fog;const je=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;Y.envMap=N.get(A.envMap||Y.environment,je),Y.envMapRotation=Y.environment!==null&&A.envMap===null?H.environmentRotation:A.envMapRotation,Be===void 0&&(A.addEventListener("dispose",tt),Be=new Map,Y.programs=Be,Y.programVariants=new Map);let ht=Be.get(Ce);if(ht!==void 0){if(Y.currentProgram===ht&&Y.lightsStateVersion===De)return fc(A,Me),ht}else Me.uniforms=se.getUniforms(A),O!==null&&A.isNodeMaterial&&O.build(A,J,Me),A.onBeforeCompile(Me,C),ht=se.acquireProgram(Me,Ce),Be.set(Ce,ht),Y.uniforms=Me.uniforms;const Fe=Y.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Fe.clippingPlanes=ne.uniform),fc(A,Me),Y.needsLights=Ed(A),Y.lightsStateVersion=De,Y.needsLights&&(Fe.ambientLightColor.value=$.state.ambient,Fe.sunLights.value=$.state.sun,Fe.sunLightShadows.value=$.state.sunShadow,Fe.directionalLights.value=$.state.directional,Fe.directionalLightShadows.value=$.state.directionalShadow,Fe.spotLights.value=$.state.spot,Fe.spotLightShadows.value=$.state.spotShadow,Fe.rectAreaLights.value=$.state.rectArea,Fe.ltc_1.value=$.state.rectAreaLTC1,Fe.ltc_2.value=$.state.rectAreaLTC2,Fe.pointLights.value=$.state.point,Fe.pointLightShadows.value=$.state.pointShadow,Fe.hemisphereLights.value=$.state.hemi,Fe.sunShadowMatrix.value=$.state.sunShadowMatrix,Fe.sunShadowCascade.value=$.state.sunShadowCascade,Fe.directionalShadowMatrix.value=$.state.directionalShadowMatrix,Fe.spotLightMatrix.value=$.state.spotLightMatrix,Fe.spotLightMap.value=$.state.spotLightMap,Fe.pointShadowMatrix.value=$.state.pointShadowMatrix),Y.numLightProbeGrids=uc(w.state.lightProbeGridArray),Y.currentProgram=ht,Y.uniformsList=null,ht}function Sd(A,H,J,Y,$){const _e=We.get(A),De=_e.currentProgram.id+","+Y+","+$;let Me=_e.programVariants.get(De);return Me===void 0?(Me=Ns(A,H,J),_e.programVariants.set(De,Me)):(_e.currentProgram=Me,_e.uniformsList=null,_e.outputColorSpace=Y,_e.toneMapping=$),Me}function dc(A){if(A.uniformsList===null){const H=A.currentProgram.getUniforms();A.uniformsList=oa.seqWithValue(H.seq,A.uniforms)}return A.uniformsList}function fc(A,H){const J=We.get(A);J.outputColorSpace=H.outputColorSpace,J.batching=H.batching,J.batchingColor=H.batchingColor,J.instancing=H.instancing,J.instancingColor=H.instancingColor,J.instancingMorph=H.instancingMorph,J.skinning=H.skinning,J.morphTargets=H.morphTargets,J.morphNormals=H.morphNormals,J.morphColors=H.morphColors,J.morphTargetsCount=H.morphTargetsCount,J.numClippingPlanes=H.numClippingPlanes,J.numIntersection=H.numClipIntersection,J.vertexAlphas=H.vertexAlphas,J.vertexTangents=H.vertexTangents,J.toneMapping=H.toneMapping}function bd(A,H,J,Y,$){H.isScene!==!0&&(H=at),Ye.resetTextureUnits();const _e=H.fog,De=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial?H.environment:null,Me=q===null?C.outputColorSpace:q.isXRRenderTarget===!0?q.texture.colorSpace:ut.workingColorSpace,Ce=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial&&!Y.envMap||Y.isMeshPhongMaterial&&!Y.envMap,Be=N.get(Y.envMap||De,Ce),je=Y.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,ht=!!J.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Fe=!!J.morphAttributes.position,lt=!!J.morphAttributes.normal,It=!!J.morphAttributes.color;let wt=ei;Y.toneMapped&&(q===null||q.isXRRenderTarget===!0)&&(wt=C.toneMapping);const bt=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,Yt=bt!==void 0?bt.length:0,Ue=We.get(Y),tn=w.state.lights;if(fe===!0&&(Pe===!0||A!==ie)){const Rt=A===ie&&Y.id===X;ne.setState(Y,A,Rt)}let vt=!1,yi=!1;Y.version===Ue.__version?Ue.needsLights&&Ue.lightsStateVersion!==tn.state.version||$.isBatchedMesh&&Ue.batching===!1||!$.isBatchedMesh&&Ue.batching===!0||$.isBatchedMesh&&Ue.batchingColor===!0&&$._colorsTexture===null||$.isBatchedMesh&&Ue.batchingColor===!1&&$._colorsTexture!==null||$.isInstancedMesh&&Ue.instancing===!1||!$.isInstancedMesh&&Ue.instancing===!0||$.isSkinnedMesh&&Ue.skinning===!1||!$.isSkinnedMesh&&Ue.skinning===!0||$.isInstancedMesh&&Ue.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&Ue.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&Ue.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&Ue.instancingMorph===!1&&$.morphTexture!==null||Ue.envMap!==Be||Y.fog===!0&&Ue.fog!==_e||Ue.numClippingPlanes!==void 0&&(Ue.numClippingPlanes!==ne.numPlanes||Ue.numIntersection!==ne.numIntersection)||Ue.vertexAlphas!==je||Ue.vertexTangents!==ht||Ue.morphTargets!==Fe||Ue.morphNormals!==lt||Ue.morphColors!==It||Ue.morphTargetsCount!==Yt||Ue.numLightProbeGrids!==uc(w.state.lightProbeGridArray)?vt=!0:(Ue.outputColorSpace!==Me||Ue.toneMapping!==wt)&&(yi=!0):(vt=!0,Ue.__version=Y.version);let $t=Ue.currentProgram;(vt===!0||yi===!0)&&($t=yi===!0?Sd(Y,H,$,Me,wt):Ns(Y,H,$),O&&Y.isNodeMaterial&&O.onUpdateProgram(Y,$t,Ue));let fr=!1,ai=!1,Si=!1;const pt=$t.getUniforms(),Xt=Ue.uniforms;if(pe.useProgram($t.program)&&(fr=!0,ai=!0,Si=!0),Y.id!==X&&(X=Y.id,ai=!0),fr||ie!==A){pe.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),pt.setValue(V,"projectionMatrix",A.projectionMatrix),pt.setValue(V,"viewMatrix",A.matrixWorldInverse);const Bt=pt.map.cameraPosition;Bt!==void 0&&Bt.setValue(V,Je.setFromMatrixPosition(A.matrixWorld)),St.logarithmicDepthBuffer&&pt.setValue(V,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&pt.setValue(V,"isOrthographic",A.isOrthographicCamera===!0),ie!==A&&(ie=A,ai=!0,Si=!0)}if(Ue.needsLights&&(tn.state.sunShadowMap.length>0&&pt.setValue(V,"sunShadowMap",tn.state.sunShadowMap,Ye),tn.state.directionalShadowMap.length>0&&pt.setValue(V,"directionalShadowMap",tn.state.directionalShadowMap,Ye),tn.state.spotShadowMap.length>0&&pt.setValue(V,"spotShadowMap",tn.state.spotShadowMap,Ye),tn.state.pointShadowMap.length>0&&pt.setValue(V,"pointShadowMap",tn.state.pointShadowMap,Ye)),$.isSkinnedMesh){pt.setOptional(V,$,"bindMatrix"),pt.setOptional(V,$,"bindMatrixInverse");const Rt=$.skeleton;Rt&&(Rt.boneTexture===null&&Rt.computeBoneTexture(),pt.setValue(V,"boneTexture",Rt.boneTexture,Ye))}$.isBatchedMesh&&(pt.setOptional(V,$,"batchingTexture"),pt.setValue(V,"batchingTexture",$._matricesTexture,Ye),pt.setOptional(V,$,"batchingIdTexture"),pt.setValue(V,"batchingIdTexture",$._indirectTexture,Ye),pt.setOptional(V,$,"batchingColorTexture"),$._colorsTexture!==null&&pt.setValue(V,"batchingColorTexture",$._colorsTexture,Ye));const Sn=J.morphAttributes;if((Sn.position!==void 0||Sn.normal!==void 0||Sn.color!==void 0)&&F.update($,J,$t),(ai||Ue.receiveShadow!==$.receiveShadow)&&(Ue.receiveShadow=$.receiveShadow,pt.setValue(V,"receiveShadow",$.receiveShadow)),(Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial)&&Y.envMap===null&&H.environment!==null&&(Xt.envMapIntensity.value=H.environmentIntensity),Xt.dfgLUT!==void 0&&(Xt.dfgLUT.value=Av()),ai){if(pt.setValue(V,"toneMappingExposure",C.toneMappingExposure),Ue.needsLights&&wd(Xt,Si),_e&&Y.fog===!0&&me.refreshFogUniforms(Xt,_e),me.refreshMaterialUniforms(Xt,Y,Ee,Ge,w.state.transmissionRenderTarget[A.id]),Ue.needsLights&&Ue.numLightProbeGrids>0){const Rt=M;let Bt=0;for(const Ln of w.state.lightProbeGridArray)Ln.texture!==null&&(Rt.textures[Bt]=Ln.texture,Rt.min[Bt]=Ln.boundingBox.min,Rt.max[Bt]=Ln.boundingBox.max,Rt.resolution[Bt]=Ln.resolution,Rt.intensity[Bt]=Ln.intensity,Bt++);for(const Ln in Rt)Rt[Ln].length=Bt;Xt.probesSH.value=Rt.textures,Xt.probesMin.value=Rt.min,Xt.probesMax.value=Rt.max,Xt.probesResolution.value=Rt.resolution,Xt.probesIntensity.value=Rt.intensity}oa.upload(V,dc(Ue),Xt,Ye)}if(Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(oa.upload(V,dc(Ue),Xt,Ye),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&pt.setValue(V,"center",$.center),pt.setValue(V,"modelViewMatrix",$.modelViewMatrix),pt.setValue(V,"normalMatrix",$.normalMatrix),pt.setValue(V,"modelMatrix",$.matrixWorld),Y.uniformsGroups!==void 0){const Rt=Y.uniformsGroups;for(let Bt=0,Ln=Rt.length;Bt<Ln;Bt++){const mc=Rt[Bt];Te.update(mc,$t),Te.bind(mc,$t)}}return $t}function wd(A,H){A.ambientLightColor.needsUpdate=H,A.sunLights.needsUpdate=H,A.sunLightShadows.needsUpdate=H,A.directionalLights.needsUpdate=H,A.directionalLightShadows.needsUpdate=H,A.pointLights.needsUpdate=H,A.pointLightShadows.needsUpdate=H,A.spotLights.needsUpdate=H,A.spotLightShadows.needsUpdate=H,A.rectAreaLights.needsUpdate=H,A.hemisphereLights.needsUpdate=H}function Ed(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return q},this.setRenderTargetTextures=function(A,H,J){const Y=We.get(A);Y.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),We.get(A.texture).__webglTexture=H,We.get(A.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:J,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,H){const J=We.get(A);J.__webglFramebuffer=H,J.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(A,H=0,J=0){q=A,B=H,G=J;let Y=null,$=!1,_e=!1;if(A){const Me=We.get(A);if(Me.__useDefaultFramebuffer!==void 0){pe.bindFramebuffer(V.FRAMEBUFFER,Me.__webglFramebuffer),ue.copy(A.viewport),W.copy(A.scissor),he=A.scissorTest,pe.viewport(ue),pe.scissor(W),pe.setScissorTest(he),X=-1;return}else if(Me.__webglFramebuffer===void 0)Ye.setupRenderTarget(A);else if(Me.__hasExternalTextures)Ye.rebindTextures(A,We.get(A.texture).__webglTexture,We.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){const je=A.depthTexture;if(Me.__boundDepthTexture!==je){if(je!==null&&We.has(je)&&(A.width!==je.image.width||A.height!==je.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ye.setupDepthRenderbuffer(A)}}const Ce=A.texture;(Ce.isData3DTexture||Ce.isDataArrayTexture||Ce.isCompressedArrayTexture)&&(_e=!0);const Be=We.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Be[H])?Y=Be[H][J]:Y=Be[H],$=!0):A.samples>0&&Ye.useMultisampledRTT(A)===!1?Y=We.get(A).__webglMultisampledFramebuffer:Array.isArray(Be)?Y=Be[J]:Y=Be,ue.copy(A.viewport),W.copy(A.scissor),he=A.scissorTest}else ue.copy(Ve).multiplyScalar(Ee).round(),W.copy(it).multiplyScalar(Ee).round(),he=dt;if(J!==0&&(Y=I),pe.bindFramebuffer(V.FRAMEBUFFER,Y)&&pe.drawBuffers(A,Y),pe.viewport(ue),pe.scissor(W),pe.setScissorTest(he),$){const Me=We.get(A.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+H,Me.__webglTexture,J)}else if(_e){const Me=H;for(let Ce=0;Ce<A.textures.length;Ce++){const Be=We.get(A.textures[Ce]);V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0+Ce,Be.__webglTexture,J,Me)}}else if(A!==null&&J!==0){const Me=We.get(A.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,Me.__webglTexture,J)}X=-1};function pc(A){const H=We.get(A);return(H.__readFormat!==A.format||H.__readType!==A.type)&&(H.__readFormat=A.format,H.__readType=A.type,H.__formatReadable=St.textureFormatReadable(A.format),H.__typeReadable=St.textureTypeReadable(A.type)),H}this.readRenderTargetPixels=function(A,H,J,Y,$,_e,De,Me=0){if(!(A&&A.isWebGLRenderTarget)){mt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ce=We.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&De!==void 0&&(Ce=Ce[De]),Array.isArray(Ce)&&(Ce=Ce[0]),Ce){const Be=pe.getBoundFramebuffer(V.READ_FRAMEBUFFER);pe.bindFramebuffer(V.READ_FRAMEBUFFER,Ce);try{const je=A.textures[Me],ht=je.format,Fe=je.type;A.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+Me);const lt=pc(je);if(lt.__formatReadable===!1){mt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(lt.__typeReadable===!1){mt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=A.width-Y&&J>=0&&J<=A.height-$&&V.readPixels(H,J,Y,$,de.convert(ht),de.convert(Fe),_e)}finally{pe.bindFramebuffer(V.READ_FRAMEBUFFER,Be)}}},this.readRenderTargetPixelsAsync=async function(A,H,J,Y,$,_e,De,Me=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ce=We.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&De!==void 0&&(Ce=Ce[De]),Array.isArray(Ce)&&(Ce=Ce[0]),Ce)if(H>=0&&H<=A.width-Y&&J>=0&&J<=A.height-$){const Be=pe.getBoundFramebuffer(V.READ_FRAMEBUFFER);pe.bindFramebuffer(V.READ_FRAMEBUFFER,Ce);const je=A.textures[Me],ht=je.format,Fe=je.type;A.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+Me);const lt=pc(je);if(lt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(lt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const It=V.createBuffer();V.bindBuffer(V.PIXEL_PACK_BUFFER,It),V.bufferData(V.PIXEL_PACK_BUFFER,_e.byteLength,V.STREAM_READ),V.readPixels(H,J,Y,$,de.convert(ht),de.convert(Fe),0),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),pe.bindFramebuffer(V.READ_FRAMEBUFFER,Be);const wt=V.fenceSync(V.SYNC_GPU_COMMANDS_COMPLETE,0);return V.flush(),await df(V,wt,4),V.bindBuffer(V.PIXEL_PACK_BUFFER,It),V.getBufferSubData(V.PIXEL_PACK_BUFFER,0,_e),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),V.deleteBuffer(It),V.deleteSync(wt),_e}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,H=null,J=0){const Y=Math.pow(2,-J),$=Math.floor(A.image.width*Y),_e=Math.floor(A.image.height*Y),De=H!==null?H.x:0,Me=H!==null?H.y:0;Ye.setTexture2D(A,0),pe.activeTexture(V.TEXTURE0),V.copyTexSubImage2D(V.TEXTURE_2D,J,0,0,De,Me,$,_e),pe.unbindTexture()},this.copyTextureToTexture=function(A,H,J=null,Y=null,$=0,_e=0){let De,Me,Ce,Be,je,ht,Fe,lt,It;const wt=A.isCompressedTexture?A.mipmaps[_e]:A.image;if(J!==null)De=J.max.x-J.min.x,Me=J.max.y-J.min.y,Ce=J.isBox3?J.max.z-J.min.z:1,Be=J.min.x,je=J.min.y,ht=J.isBox3?J.min.z:0;else{const pt=Math.pow(2,-$);De=Math.floor(A.width*pt),Me=Math.floor(A.height*pt),A.isDataArrayTexture?Ce=wt.depth:A.isData3DTexture?Ce=Math.floor(wt.depth*pt):Ce=1,Be=0,je=0,ht=0}Y!==null?(Fe=Y.x,lt=Y.y,It=Y.z):(Fe=0,lt=0,It=0);const bt=de.convert(H.format),Yt=de.convert(H.type);let Ue;H.isData3DTexture?(Ye.setTexture3D(H,0),Ue=V.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(Ye.setTexture2DArray(H,0),Ue=V.TEXTURE_2D_ARRAY):(Ye.setTexture2D(H,0),Ue=V.TEXTURE_2D),pe.activeTexture(V.TEXTURE0),pe.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,H.flipY),pe.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),pe.pixelStorei(V.UNPACK_ALIGNMENT,H.unpackAlignment);const tn=pe.getParameter(V.UNPACK_ROW_LENGTH),vt=pe.getParameter(V.UNPACK_IMAGE_HEIGHT),yi=pe.getParameter(V.UNPACK_SKIP_PIXELS),$t=pe.getParameter(V.UNPACK_SKIP_ROWS),fr=pe.getParameter(V.UNPACK_SKIP_IMAGES);pe.pixelStorei(V.UNPACK_ROW_LENGTH,wt.width),pe.pixelStorei(V.UNPACK_IMAGE_HEIGHT,wt.height),pe.pixelStorei(V.UNPACK_SKIP_PIXELS,Be),pe.pixelStorei(V.UNPACK_SKIP_ROWS,je),pe.pixelStorei(V.UNPACK_SKIP_IMAGES,ht);const ai=A.isDataArrayTexture||A.isData3DTexture,Si=H.isDataArrayTexture||H.isData3DTexture;if(A.isDepthTexture){const pt=We.get(A),Xt=We.get(H),Sn=We.get(pt.__renderTarget),Rt=We.get(Xt.__renderTarget);pe.bindFramebuffer(V.READ_FRAMEBUFFER,Sn.__webglFramebuffer),pe.bindFramebuffer(V.DRAW_FRAMEBUFFER,Rt.__webglFramebuffer);for(let Bt=0;Bt<Ce;Bt++)ai&&(V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,We.get(A).__webglTexture,$,ht+Bt),V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,We.get(H).__webglTexture,_e,It+Bt)),V.blitFramebuffer(Be,je,Be+De,je+Me,Fe,lt,Fe+De,lt+Me,V.DEPTH_BUFFER_BIT,V.NEAREST);pe.bindFramebuffer(V.READ_FRAMEBUFFER,null),pe.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else if($!==0||A.isRenderTargetTexture||We.has(A)){const pt=We.get(A),Xt=We.get(H);pe.bindFramebuffer(V.READ_FRAMEBUFFER,U),pe.bindFramebuffer(V.DRAW_FRAMEBUFFER,P);for(let Sn=0;Sn<Ce;Sn++)ai?V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,pt.__webglTexture,$,ht+Sn):V.framebufferTexture2D(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,pt.__webglTexture,$),Si?V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Xt.__webglTexture,_e,It+Sn):V.framebufferTexture2D(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,Xt.__webglTexture,_e),$!==0?V.blitFramebuffer(Be,je,Be+De,je+Me,Fe,lt,Fe+De,lt+Me,V.COLOR_BUFFER_BIT,V.NEAREST):Si?V.copyTexSubImage3D(Ue,_e,Fe,lt,It+Sn,Be,je,De,Me):V.copyTexSubImage2D(Ue,_e,Fe,lt,Be,je,De,Me);pe.bindFramebuffer(V.READ_FRAMEBUFFER,null),pe.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else Si?A.isDataTexture||A.isData3DTexture?V.texSubImage3D(Ue,_e,Fe,lt,It,De,Me,Ce,bt,Yt,wt.data):H.isCompressedArrayTexture?V.compressedTexSubImage3D(Ue,_e,Fe,lt,It,wt.width,wt.height,Ce,bt,wt.data):V.texSubImage3D(Ue,_e,Fe,lt,It,De,Me,Ce,bt,Yt,wt):A.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,_e,Fe,lt,De,Me,bt,Yt,wt.data):A.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,_e,Fe,lt,wt.width,wt.height,bt,wt.data):V.texSubImage2D(V.TEXTURE_2D,_e,Fe,lt,De,Me,bt,Yt,wt);pe.pixelStorei(V.UNPACK_ROW_LENGTH,tn),pe.pixelStorei(V.UNPACK_IMAGE_HEIGHT,vt),pe.pixelStorei(V.UNPACK_SKIP_PIXELS,yi),pe.pixelStorei(V.UNPACK_SKIP_ROWS,$t),pe.pixelStorei(V.UNPACK_SKIP_IMAGES,fr),_e===0&&H.generateMipmaps===!0&&H.mipmapsAutoUpdate===!0&&V.generateMipmap(Ue),pe.unbindTexture()},this.initRenderTarget=function(A){We.get(A).__webglFramebuffer===void 0&&Ye.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Ye.setTextureCube(A,0):A.isData3DTexture?Ye.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Ye.setTexture2DArray(A,0):Ye.setTexture2D(A,0),pe.unbindTexture()},this.resetState=function(){B=0,G=0,q=null,pe.reset(),we.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Nn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=ut._getDrawingBufferColorSpace(e),t.unpackColorSpace=ut._getUnpackColorSpace()}}class id extends vs{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;const e=new _i;e.deleteAttribute("uv");const t=new qe({side:jt}),n=new qe,i=new Ii(16777215,900,28,2);i.position.set(.418,16.199,.3),this.add(i);const r=new Se(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);const a=new kf(e,n,6),o=new Ht;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);const c=new Se(e,os(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);const l=new Se(e,os(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);const u=new Se(e,os(17));u.position.set(14.904,12.198,-1.832),u.scale.set(.15,4.265,6.331),this.add(u);const d=new Se(e,os(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);const h=new Se(e,os(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);const f=new Se(e,os(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){super.dispose();const e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(const t of e)t.dispose()}}function os(s){return new bp({color:0,emissive:16777215,emissiveIntensity:s})}const Cn=(...s)=>s,Rv=Cn([.5,0],[.55,.1],[.6,-.05],[.6,.15],[.55,.25],[.45,.3],[.35,.2],[.25,-.15],[.2,-.35],[.15,-.4],[.1,-.3],[.1,.1],[.1,.35],[.08,.45],[.08,.3],[.06,0],[.06,-.25],[.06,-.35]),Cv=Cn([.7,0],[.8,.05],[.9,0],[.95,-.1],[.9,-.2],[.75,-.25],[.55,-.2],[.35,.1],[.25,.35],[.2,.45],[.15,.4],[.12,.2],[.1,-.2],[.1,-.45],[.08,-.5],[.08,-.3],[.06,.1],[.06,.35],[.05,.4]),Pv=Cn([.85,0],[.95,.1],[1.05,.05],[1.1,-.1],[1,-.3],[.8,-.45],[.55,-.4],[.35,.2],[.3,.55],[.25,.65],[.2,.5],[.15,.1],[.12,-.35],[.1,-.6],[.1,-.55],[.08,-.2],[.08,.3],[.06,.55]),Nv=Cn([.6,0],[.65,.15],[.7,.25],[.6,.3],[.5,.15],[.4,-.1],[.3,-.3],[.25,-.35],[.2,-.2],[.15,.1],[.12,.3],[.1,.35],[.1,.15],[.08,-.15]),Lv=Cn([1.6,.1]),An=s=>({armorPen:.7,falloff:.06,penetration:1,recoilRandom:.12,kick:1,reloadAt:.7,draw:.6,range:25,reserve:s.mag*3,...s}),Le={moewe:An({id:"moewe",name:"Möwe",kind:"pistol",slot:"secondary",price:200,team:0,damage:33,pellets:1,rpm:380,mag:12,auto:!1,moveSpeed:5.9,armorPen:.55,spread:{base:.18,move:2.2,air:6,crouch:.8,fire:.9,recover:4},recoil:Lv,reload:2.1,killReward:300,silent:!0,range:20}),krabbe:An({id:"krabbe",name:"Krabbe",kind:"pistol",slot:"secondary",price:200,team:1,damage:29,pellets:1,rpm:420,mag:18,auto:!1,moveSpeed:5.9,armorPen:.5,spread:{base:.3,move:2.6,air:6,crouch:.8,fire:1.1,recover:4},recoil:Cn([1.3,.15]),reload:2.2,killReward:300,range:18}),anker:An({id:"anker",name:"Anker",kind:"pistol",slot:"secondary",price:700,damage:58,pellets:1,rpm:210,mag:7,auto:!1,moveSpeed:5.6,armorPen:.85,spread:{base:.15,move:3.4,air:7,crouch:.8,fire:2.8,recover:2.6},recoil:Cn([3.4,.3]),reload:2.3,killReward:300,kick:2.2,range:30}),stint:An({id:"stint",name:"Stint",kind:"smg",slot:"primary",price:1200,damage:25,pellets:1,rpm:820,mag:30,auto:!0,moveSpeed:5.7,armorPen:.6,spread:{base:.5,move:.9,air:5,crouch:.85,fire:.18,recover:6},recoil:Rv,reload:2.3,killReward:600,range:16,falloff:.09}),kescher:An({id:"kescher",name:"Kescher",kind:"shotgun",slot:"primary",price:1300,damage:18,pellets:9,rpm:75,mag:6,auto:!1,moveSpeed:5.4,armorPen:.6,spread:{base:4.2,move:.8,air:2,crouch:.95,fire:.5,recover:3},recoil:Cn([4,.4]),reload:.55,killReward:900,range:6,falloff:.22,shellReload:!0,kick:2.5}),lotse:An({id:"lotse",name:"Lotse",kind:"rifle",slot:"primary",price:3e3,team:0,damage:32,pellets:1,rpm:680,mag:28,auto:!0,moveSpeed:5.4,armorPen:.75,spread:{base:.1,move:4.2,air:9,crouch:.75,fire:.22,recover:5},recoil:Cv,reload:2.6,killReward:300,range:40,falloff:.03,penetration:2}),brecher:An({id:"brecher",name:"Brecher",kind:"rifle",slot:"primary",price:2800,team:1,damage:36,pellets:1,rpm:600,mag:30,auto:!0,moveSpeed:5.4,armorPen:.78,spread:{base:.14,move:4.6,air:9,crouch:.75,fire:.28,recover:4.6},recoil:Pv,reload:2.5,killReward:300,range:40,falloff:.035,penetration:2,headOneShotHelmet:!0}),dorn:An({id:"dorn",name:"Dorn",kind:"sniper",slot:"primary",price:1800,damage:74,pellets:1,rpm:50,mag:8,auto:!1,moveSpeed:5.6,armorPen:.85,spread:{base:.04,move:2.2,air:8,crouch:.8,fire:3,recover:3},recoil:Cn([2.5,.2]),reload:3,killReward:300,range:80,falloff:.01,penetration:2,scope:40}),leuchtturm:An({id:"leuchtturm",name:"Leuchtturm",kind:"sniper",slot:"primary",price:4700,damage:118,pellets:1,rpm:40,mag:5,auto:!1,moveSpeed:4.9,armorPen:.97,spread:{base:.02,move:6.5,air:14,crouch:.75,fire:5,recover:2},recoil:Cn([4.5,.2]),reload:3.6,killReward:100,range:120,falloff:0,penetration:3,scope:22,bodyLethal:!0,kick:3}),walross:An({id:"walross",name:"Walross",kind:"mg",slot:"primary",price:4500,damage:34,pellets:1,rpm:720,mag:90,auto:!0,moveSpeed:4.9,armorPen:.78,spread:{base:.6,move:5,air:10,crouch:.7,fire:.12,recover:3.5},recoil:Nv,reload:4.8,killReward:300,range:35,falloff:.04,penetration:2,reserve:180}),messer:An({id:"messer",name:"Austernmesser",kind:"knife",slot:"knife",price:0,damage:35,pellets:1,rpm:100,mag:0,auto:!0,moveSpeed:6.2,armorPen:.85,spread:{base:0,move:0,air:0,crouch:1,fire:0,recover:1},recoil:Cn([0,0]),reload:0,killReward:1500,range:1.6,reserve:0})},$r={0:"moewe",1:"krabbe"},Et={nebel:{id:"nebel",name:"Nebelboje",price:300,fuse:1.6,radius:5.2,duration:16},blitz:{id:"blitz",name:"Blitzboje",price:200,fuse:1.4,radius:22,duration:2.6},spreng:{id:"spreng",name:"Sprengboje",price:300,fuse:1.6,radius:7,duration:0},brand:{id:"brand",name:"Brandöl",price:500,fuse:1.8,radius:3.4,duration:7},koeder:{id:"koeder",name:"Klangköder",price:50,fuse:1,radius:0,duration:6}},vl=4,Js={vest:650,vestHelmet:1e3,kit:400},ft={walkShare:.52,crouchShare:.34,airAccel:8,airMax:.9,jumpVel:4.65,gravity:9.81,eye:1.65,eyeCrouch:1.15,height:1.82,heightCrouch:1.3,radius:.32,step:.55,fallSafe:4.5,fallDmgPerM:11,tagSlow:.45,tagTime:.35,waterSlow:.62,stepHear:22,crouchTime:.12},Jt={start:800,max:16e3,win:3250,winObjective:3500,lossBase:1400,lossStep:500,lossMax:3400,plantDefuse:300,plantLossBonus:600},Gt={buy:15,round:110,plant:3.2,fuse:40,defuse:10,defuseKit:5,end:5,flood:45,dmRespawn:2,tick:1/64},Rn={long:13,short:7,halfLong:12,halfShort:6,overtimeRounds:6,overtimeMoney:1e4},Iv={head:4,chest:1,stomach:1.25,arm:1,legs:.75},sd={leicht:{react:[.55,.75],aimErr:3.4,aimSpeed:4.2,nades:.05,burst:3,tactics:0},normal:{react:[.35,.5],aimErr:1.9,aimSpeed:6.5,nades:.35,burst:4,tactics:1},schwer:{react:[.23,.33],aimErr:1.05,aimSpeed:9,nades:.7,burst:5,tactics:2},experte:{react:[.17,.24],aimErr:.6,aimSpeed:12,nades:.95,burst:6,tactics:3}},Ph={"#":{top:5.5,mat:"concrete",ch:"#"},W:{top:3.2,mat:"wood",ch:"W"},M:{top:3.2,mat:"metal",ch:"M"},".":{top:0,mat:"concrete",ch:"."},A:{top:0,mat:"concrete",ch:"A"},B:{top:0,mat:"concrete",ch:"B"},"~":{top:-.5,mat:"concrete",ch:"~"},c:{top:1,mat:"wood",ch:"c"},C:{top:2.6,mat:"metal",ch:"C"},o:{top:1.1,mat:"metal",ch:"o"},s:{top:.5,mat:"grate",ch:"s"},h:{top:1,mat:"grate",ch:"h"},w:{top:1.6,mat:"rail",ch:"w"},b:{top:-1.2,mat:"water",ch:"b"},L:{top:0,mat:"metal",ch:"L"},P:{top:2,mat:"metal",ch:"P"},g:{top:0,mat:"concrete",ch:"g"}};function rd(){const t=Array.from({length:104},()=>Array(80).fill("#")),n=(a,o,c,l,u)=>{for(let d=o;d<l;d++)for(let h=a;h<c;h++)h>=0&&d>=0&&h<80&&d<104&&(t[d][h]=u)};n(30,2,50,12,"."),n(14,4,66,10,"."),n(34,6,36,8,"c"),n(45,6,47,8,"c"),n(4,12,28,34,"."),n(10,16,22,28,"A"),n(14,10,18,12,"."),n(28,20,30,24,"."),n(6,34,10,36,"."),n(12,19,14,21,"P"),n(18,24,20,26,"P"),n(23,14,26,16,"C"),n(15,30,17,32,"c"),n(22,29,24,30,"o"),n(4,13,7,31,"h"),n(4,31,7,33,"s"),n(7,22,8,23,"s"),n(25,26,27,28,"c"),n(52,12,76,38,"."),n(56,18,70,30,"B"),n(60,10,64,12,"."),n(50,22,52,26,"."),n(66,38,72,40,"."),n(57,15,62,17,"C"),n(62,15,63,16,"L"),n(65,27,72,29,"C"),n(73,19,76,22,"C"),n(54,32,56,34,"c"),n(61,22,63,24,"c"),n(68,20,69,21,"o"),n(53,25,54,26,"o"),n(30,14,50,30,"."),n(36,12,44,14,"."),n(39,19,41,21,"c"),n(33,25,35,27,"c"),n(45,16,47,17,"o"),n(32,32,48,52,"."),n(38,30,42,32,"."),n(38,52,42,54,"."),n(33,44,38,51,"h"),n(38,47,39,50,"s"),n(40,40,47,41,"W"),n(43,40,44,41,"."),n(34,34,36,36,"c"),n(45,35,47,37,"o"),n(10,36,32,39,"."),n(30,40,32,43,"."),n(20,36,22,37,"c"),n(2,36,11,92,"."),n(11,40,27,84,"b"),n(11,40,12,84,"w"),n(11,40,27,41,"w"),n(11,83,27,84,"w"),n(26,40,27,84,"w"),n(4,52,6,54,"c"),n(7,66,9,68,"o"),n(3,76,5,78,"c"),n(66,40,72,88,"~"),n(48,45,66,49,"~"),n(57,45,58,46,"o"),n(38,54,42,88,"."),n(36,64,44,70,"."),n(36,66,38,68,"c"),n(2,88,78,94,"."),n(14,94,66,101,"."),n(22,90,24,92,"c"),n(56,90,58,92,"c"),n(66,88,72,89,"~");const i=[];for(let a=0;a<104;a++)for(let o=0;o<80;o++)i.push(Ph[t[a][o]]??Ph["#"]);const r=(a,o,c,l)=>Array.from({length:c},(u,d)=>({x:a+d*l+.5,z:o+.5}));return{name:"Siel",w:80,d:104,cells:i,spawns:[[...r(34,4,5,3)],[...r(32,96,5,4)]],sites:[{id:"A",rect:{x0:10,z0:16,x1:22,z1:28},center:{x:16,z:22}},{id:"B",rect:{x0:56,z0:18,x1:70,z1:30},center:{x:63,z:24}}],zones:[{name:"Pumpenhalle (A)",en:"Pump hall (A)",rect:{x0:4,z0:12,x1:28,z1:34}},{name:"Trockendock (B)",en:"Dry dock (B)",rect:{x0:52,z0:12,x1:76,z1:40}},{name:"Schleusenplatz",en:"Lock square",rect:{x0:28,z0:12,x1:52,z1:30}},{name:"Schleusenhaus",en:"Lock house",rect:{x0:32,z0:30,x1:48,z1:54}},{name:"Pier",en:"Pier",rect:{x0:10,z0:36,x1:32,z1:44}},{name:"Kaimauer",en:"Quay wall",rect:{x0:0,z0:34,x1:11,z1:88}},{name:"Hafenbecken",en:"Harbour basin",rect:{x0:11,z0:40,x1:27,z1:84}},{name:"Unterführung",en:"Underpass",rect:{x0:48,z0:44,x1:66,z1:50}},{name:"Spülkanal",en:"Flush channel",rect:{x0:66,z0:40,x1:72,z1:88}},{name:"Gasse",en:"Alley",rect:{x0:34,z0:54,x1:46,z1:88}},{name:"Verbindungsgang",en:"Back corridor",rect:{x0:12,z0:3,x1:68,z1:12}},{name:"Brandungslager",en:"Raiders' yard",rect:{x0:0,z0:88,x1:80,z1:104}}],flood:[{x0:66,z0:40,x1:72,z1:89},{x0:48,z0:45,x1:66,z1:49}],floodTop:-.5+.45,nadeSpots:[{site:"A",from:{x:8,z:40},to:{x:8,z:32},kind:"nebel"},{site:"A",from:{x:31,z:38},to:{x:26,z:25},kind:"nebel"},{site:"A",from:{x:7,z:38},to:{x:12,z:26},kind:"blitz"},{site:"B",from:{x:69,z:44},to:{x:69,z:34},kind:"nebel"},{site:"B",from:{x:69,z:46},to:{x:64,z:30},kind:"blitz"},{site:"B",from:{x:40,z:31},to:{x:51,z:24},kind:"nebel"}],holds:[{site:"A",x:14.5,z:14.5,look:{x:8,z:34}},{site:"A",x:24.5,z:18.5,look:{x:29,z:22}},{site:"A",x:5.5,z:20.5,look:{x:8,z:34}},{site:"B",x:66.5,z:14.5,look:{x:69,z:39}},{site:"B",x:58.5,z:31.5,look:{x:51,z:24}},{site:"B",x:74.5,z:34.5,look:{x:69,z:39}},{site:"mid",x:40.5,z:15.5,look:{x:40,z:31}},{site:"mid",x:31.5,z:16.5,look:{x:40,z:31}}],ladders:[{x:62,z:15,top:2.6,face:-1}]}}class ad{constructor(e){R(this,"m");R(this,"w");R(this,"d");R(this,"flood",-9);R(this,"smoke");R(this,"fire");this.m=e,this.w=e.w,this.d=e.d,this.smoke=new Uint16Array(e.w*e.d),this.fire=new Float32Array(e.w*e.d)}cell(e,t){const n=Math.floor(e),i=Math.floor(t);return n<0||i<0||n>=this.w||i>=this.d?Nh:this.m.cells[i*this.w+n]}top(e,t){return this.cell(e,t).top}inFlood(e,t){return this.flood>-8&&this.m.flood.some(n=>e>=n.x0&&e<n.x1&&t>=n.z0&&t<n.z1)}waterAt(e,t){return this.inFlood(e,t)?this.flood:-9}zoneName(e,t,n=!1){const i=this.m.zones.find(r=>e>=r.rect.x0&&e<r.rect.x1&&t>=r.rect.z0&&t<r.rect.z1);return i?n?i.en:i.name:""}site(e,t){var n;return((n=this.m.sites.find(i=>e>=i.rect.x0&&e<i.rect.x1&&t>=i.rect.z0&&t<i.rect.z1))==null?void 0:n.id)??null}groundUnder(e,t,n,i=1/0){let r=-1/0;for(const[a,o]of Lh){const c=this.top(e+a*n,t+o*n);c<=i&&c>r&&(r=c)}return r}blocked(e,t,n,i,r){for(const[a,o]of Lh){const c=this.top(e+a*i,t+o*i);if(c>n+.001&&c<n+r+10&&c>n)return!0}return!1}smokeAt(e,t,n){const i=Math.floor(e),r=Math.floor(n);return i<0||r<0||i>=this.w||r>=this.d?!1:this.smoke[r*this.w+i]>0&&t<this.top(e,n)+3.4}trace(e,t,n,i,r,a,o,c={}){let l=Math.floor(e),u=Math.floor(n);const d=i>0?1:-1,h=a>0?1:-1,f=i!==0?Math.abs(1/i):1/0,p=a!==0?Math.abs(1/a):1/0;let g=i!==0?(i>0?l+1-e:e-l)*f:1/0,m=a!==0?(a>0?u+1-n:n-u)*p:1/0,x=0,_=0,y=[0,1,0];for(;x<o&&_++<400;){const M=Math.min(g,m,o),E=l<0||u<0||l>=this.w||u>=this.d?Nh:this.m.cells[u*this.w+l],w=t+r*x,v=t+r*M;if(Math.min(w,v)<E.top&&E.mat!=="rail"){let S=x;return w>=E.top&&r<0&&(S=(E.top-t)/r,y=[0,1,0]),{dist:Math.max(0,S),mat:E.mat,cell:u*this.w+l,normal:y,top:E.top}}if(c.smoke&&this.smoke[u*this.w+l]>0&&Math.min(w,v)<E.top+3.4)return{dist:x,mat:"smoke",cell:u*this.w+l,normal:y,top:E.top};if(g<m?(x=g,g+=f,l+=d,y=[-d,0,0]):(x=m,m+=p,u+=h,y=[0,0,-h]),x>=o)break}return{dist:o,mat:null,cell:-1,normal:y,top:0}}los(e,t,n,i,r,a,o=!0){const c=i-e,l=r-t,u=a-n,d=Math.hypot(c,l,u);return d<1e-4?!0:this.trace(e,t,n,c/d,l/d,u/d,d,{smoke:o}).dist>=d-.05}fillSmoke(e,t,n,i){var d;const r=Math.floor(t)*this.w+Math.floor(e),a=Math.round(Math.PI*n*n),o=[],c=new Set([r]),l=[r],u=((d=this.m.cells[r])==null?void 0:d.top)??0;for(;l.length&&o.length<a;){const h=l.shift();o.push(h),this.smoke[h]=i;const f=h%this.w,p=h/this.w|0;for(const[g,m]of Dv){const x=f+g,_=p+m;if(x<0||_<0||x>=this.w||_>=this.d)continue;const y=_*this.w+x;c.has(y)||(c.add(y),this.m.cells[y].top>u+2.2)||Math.hypot(x-e,_-t)>n*1.6||l.push(y)}}return o}clearSmoke(e,t){for(const n of e)this.smoke[n]===t&&(this.smoke[n]=0)}walkable(e,t){const n=this.m.cells[t*this.w+e];return!!n&&n.top<1.2&&n.mat!=="rail"&&n.top>-1}}const Nh={top:50,mat:"concrete",ch:"#"},Lh=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]],Dv=[[1,0],[-1,0],[0,1],[0,-1]];function od(s,e,t,n,i,r=12e3){const a=s.w,o=Math.floor(t)*a+Math.floor(e);let c=Math.floor(i)*a+Math.floor(n);if(!s.walkable(c%a,c/a|0)){let p=-1,g=1e9;for(let m=1;m<4&&p<0;m++)for(let x=-m;x<=m;x++)for(let _=-m;_<=m;_++){const y=Math.floor(n)+_,M=Math.floor(i)+x;if(y>=0&&M>=0&&y<a&&M<s.d&&s.walkable(y,M)){const E=_*_+x*x;E<g&&(g=E,p=M*a+y)}}if(p<0)return null;c=p}const l=new Map([[o,0]]),u=new Map,d=new Fv,h=p=>{const g=Math.abs(p%a-c%a),m=Math.abs((p/a|0)-(c/a|0));return Math.max(g,m)+.414*Math.min(g,m)};d.push(o,h(o));let f=0;for(;d.size&&f++<r;){const p=d.pop();if(p===c){const y=[];let M=p;for(;M!==o;)y.push({x:M%a+.5,z:(M/a|0)+.5}),M=u.get(M);return y.reverse()}const g=p%a,m=p/a|0,x=s.m.cells[p].top,_=l.get(p);for(const[y,M]of ld){const E=g+y,w=m+M;if(E<1||w<1||E>=a-1||w>=s.d-1||!s.walkable(E,w)||y&&M&&(!s.walkable(g+y,m)||!s.walkable(g,m+M)))continue;const v=w*a+E,S=s.m.cells[v].top;if(Math.abs(S-x)>.55)continue;const L=Uv(s,E,w)?.6:0,C=_+(y&&M?1.414:1)+L+(s.fire[v]>0?30:0);C<(l.get(v)??1/0)&&(l.set(v,C),u.set(v,p),d.push(v,C+h(v)))}}return null}const ld=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],Uv=(s,e,t)=>{for(const[n,i]of ld){const r=s.m.cells[(t+i)*s.w+e+n];if(r&&r.top>1.2)return!0}return!1};class Fv{constructor(){R(this,"k",[]);R(this,"p",[])}get size(){return this.k.length}push(e,t){this.k.push(e),this.p.push(t);let n=this.k.length-1;for(;n>0;){const i=n-1>>1;if(this.p[i]<=this.p[n])break;this.swap(n,i),n=i}}pop(){const e=this.k[0],t=this.k.pop(),n=this.p.pop();if(this.k.length){this.k[0]=t,this.p[0]=n;let i=0;for(;;){const r=2*i+1,a=r+1;let o=i;if(r<this.k.length&&this.p[r]<this.p[o]&&(o=r),a<this.k.length&&this.p[a]<this.p[o]&&(o=a),o===i)break;this.swap(i,o),i=o}}return e}swap(e,t){[this.k[e],this.k[t]]=[this.k[t],this.k[e]],[this.p[e],this.p[t]]=[this.p[t],this.p[e]]}}const cr=()=>({fwd:0,right:0,yaw:0,pitch:0,jump:!1,crouch:!1,walk:!1,fire:!1,alt:!1,reload:!1,use:!1,drop:!1,inspect:!1,slot:0,nade:null});class Kr{constructor(e,t,n,i){R(this,"id");R(this,"name");R(this,"squad");R(this,"bot");R(this,"dummy",!1);R(this,"alive",!1);R(this,"hp",100);R(this,"armor",0);R(this,"helmet",!1);R(this,"kit",!1);R(this,"money",Jt.start);R(this,"x",0);R(this,"y",0);R(this,"z",0);R(this,"vx",0);R(this,"vy",0);R(this,"vz",0);R(this,"px",0);R(this,"py",0);R(this,"pz",0);R(this,"yaw",0);R(this,"pitch",0);R(this,"crouch",0);R(this,"onGround",!0);R(this,"airTop",0);R(this,"ladder",!1);R(this,"primary",null);R(this,"secondary",null);R(this,"nades",[]);R(this,"resonator",!1);R(this,"slot",2);R(this,"nade",null);R(this,"drawEnd",0);R(this,"reloadEnd",0);R(this,"reloadAdd",0);R(this,"reloading",!1);R(this,"nextFire",0);R(this,"lastFire",-9);R(this,"triggerHeld",!1);R(this,"altHeld",!1);R(this,"shots",0);R(this,"punchP",0);R(this,"punchY",0);R(this,"spreadFire",0);R(this,"inspectEnd",0);R(this,"knifeSwing",0);R(this,"tagEnd",0);R(this,"flashEnd",0);R(this,"flashStart",0);R(this,"flashPower",0);R(this,"stepDist",0);R(this,"deadAt",0);R(this,"spawnProt",0);R(this,"planting",0);R(this,"defusing",0);R(this,"useHeld",!1);R(this,"lastHurtBy",-1);R(this,"hurtBy",new Map);R(this,"stats",{kills:0,deaths:0,assists:0,damage:0,mvp:0,hs:0,plants:0,defuses:0});R(this,"roundKills",0);R(this,"roundDamage",0);R(this,"bought",[]);R(this,"input",cr());R(this,"prevInput",cr());R(this,"skins",{});this.id=e,this.name=t,this.squad=n,this.bot=i}gun(){return this.slot===1?this.primary:this.slot===2?this.secondary:this.slot===3?zv:null}get eye(){return this.y+ft.eye-(ft.eye-ft.eyeCrouch)*this.crouch}get height(){return ft.height-(ft.height-ft.heightCrouch)*this.crouch}speed(){return Math.hypot(this.vx,this.vz)}maxSpeed(){const e=this.gun();return e?Le[e.id].moveSpeed:6}}const zv={id:"messer",ammo:0,reserve:0,skin:0},yo=Math.PI/180,Zr=(s,e,t)=>s<e?e:s>t?t:s;function kv(s){let e=s>>>0||1;return()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}const Ih=["Hauke","Wiebke","Momme","Tjark","Imke","Ocko","Swantje","Fenna","Jelto","Ubbo","Gesche","Lüder","Tamme","Rieke","Eilert"];class Ov{constructor(e={}){R(this,"world");R(this,"cfg");R(this,"r");R(this,"players",[]);R(this,"time",0);R(this,"tick",0);R(this,"phase","warmup");R(this,"phaseEnd",0);R(this,"round",0);R(this,"score",[0,0]);R(this,"swapped",!1);R(this,"loss",[0,0]);R(this,"overtime",0);R(this,"otRound",0);R(this,"needed",Rn.long);R(this,"res",{state:"none",carrier:-1,x:0,y:0,z:0,site:null,fuseEnd:0,beep:0,plantedBy:-1});R(this,"nades",[]);R(this,"clouds",[]);R(this,"drops",[]);R(this,"events",[]);R(this,"sounds",[]);R(this,"smokeHoles",new Map);R(this,"history",[]);R(this,"lastRound",null);R(this,"nextId",1);R(this,"floodLevel",-9);R(this,"dmLimit",30);R(this,"planTag",0);R(this,"roundStart",0);R(this,"decoys",[]);this.cfg={mode:"match",level:"normal",seed:Math.random()*1e9|0,humanSide:0,humans:1,bots:!0,friendlyFire:!1,infiniteAmmo:!1,...e},this.r=kv(this.cfg.seed),this.world=new ad(rd()),this.cfg.mode==="short"&&(this.needed=Rn.short),this.setup()}get half(){return this.cfg.mode==="short"?Rn.halfShort:Rn.halfLong}side(e){return e.squad^(this.swapped?1:0)}enemies(e,t){return e!==t&&(this.cfg.mode==="dm"||e.squad!==t.squad)}human(){return this.players.find(e=>!e.bot&&!e.dummy)??null}emit(e){this.events.push(e)}sound(e,t,n,i,r){this.sounds.push({x:t,z:n,r:i,kind:r,t:this.time,side:e?this.side(e):0,id:e?e.id:-1})}radio(e,t,n){this.emit({t:"radio",id:e.id,text:t,en:n})}setup(){const e=this.cfg.humanSide===0?0:1;let t=0;const n=[...Ih].sort(()=>this.r()-.5);if(this.cfg.mode==="train"){const i=new Kr(this.nextId++,"Du",0,!1);this.players.push(i);const r=[[40,72],[43,60],[37,58],[40,46],[44,34],[36,34],[9,70],[5,50],[19,37],[40,24]];for(const[a,o]of r){const c=new Kr(this.nextId++,`Ziel ${++t}`,1,!1);c.dummy=!0,c.x=a+.5,c.z=o+.5,this.players.push(c)}this.cfg.infiniteAmmo=!0}else{const r=Math.min(this.cfg.humans,10);for(let a=0;a<10;a++){const o=this.cfg.mode==="dm"?a%2:a<5?e:1-e,c=a<r;this.players.push(new Kr(this.nextId++,c?"Du":n[t++%n.length],o,!c))}}if(this.cfg.mode==="dm"){for(const i of this.players)i.money=16e3;this.startDm()}else this.cfg.mode==="train"?this.startTrain():this.startRound()}startRound(){this.round++,this.phase="buy",this.phaseEnd=this.time+Gt.buy,this.roundStart=this.time,this.nades=[];for(const n of this.clouds)this.world.clearSmoke(n.cells,n.id);this.clouds=[],this.world.fire.fill(0),this.drops=[],this.smokeHoles.clear(),this.floodLevel=-9,this.world.flood=-9,this.planTag++,this.res={state:"none",carrier:-1,x:0,y:0,z:0,site:null,fuseEnd:0,beep:0,plantedBy:-1};const e=[0,0];for(const n of this.players){const i=this.side(n),r=this.world.m.spawns[i][e[i]++%5];n.alive||(n.primary=null,n.armor=0,n.helmet=!1,n.kit=!1,n.nades=[]),(!n.secondary||Le[n.secondary.id].team!==void 0&&Le[n.secondary.id].team!==i)&&(n.secondary=this.newGun($r[i],n)),i===0&&!n.alive&&(n.kit=!1),n.resonator=!1,n.alive=!0,n.hp=100,n.x=n.px=r.x,n.z=n.pz=r.z,n.y=n.py=this.world.top(r.x,r.z),n.vx=n.vy=n.vz=0,n.yaw=i===0?Math.PI+(r.x-40)*-.03:Math.atan2(r.x-40,r.z-84),n.pitch=0,n.input.yaw=n.yaw,n.input.pitch=0,n.crouch=0,n.slot=n.primary?1:2,n.reloading=!1,n.planting=n.defusing=0,n.flashEnd=0,n.hurtBy.clear(),n.roundKills=0,n.roundDamage=0,n.bought=[],n.shots=0,n.punchP=n.punchY=0,i!==0&&(n.kit=!1)}const t=this.players.filter(n=>this.side(n)===1);if(t.length){const n=t[Math.floor(this.r()*t.length)];n.resonator=!0,this.res.state="carried",this.res.carrier=n.id}this.emit({t:"phase",phase:"buy"})}startDm(){this.phase="live",this.phaseEnd=this.time+600,this.round=1;for(const e of this.players)this.respawnDm(e);this.emit({t:"phase",phase:"live"})}startTrain(){this.phase="live",this.phaseEnd=1/0,this.round=1;for(const e of this.players)e.alive=!0,e.hp=100,e.px=e.x,e.pz=e.z,e.dummy?(e.yaw=Math.PI*0,e.armor=e.id%2?100:0,e.helmet=e.id%3===0):(e.x=e.px=40.5,e.z=e.pz=92.5,e.money=16e3,e.secondary=this.newGun("moewe",e),e.primary=this.newGun("lotse",e),e.slot=1,e.nades=["nebel","blitz","spreng","brand"],e.armor=100,e.helmet=!0),e.y=e.py=this.world.top(e.x,e.z)}openYaw(e,t){let n=0,i=-1;const r=this.r()*Math.PI,a=this.world.top(e,t)+1.6;for(let o=0;o<16;o++){const c=r+o*Math.PI/8;let l=1;for(;l<30&&this.world.los(e,a,t,e-Math.sin(c)*l,a,t-Math.cos(c)*l,!1);)l++;l>i&&(i=l,n=c)}return n}respawnDm(e){const t=[...this.world.m.spawns[0],...this.world.m.spawns[1],...this.world.m.holds.map(r=>({x:r.x,z:r.z})),{x:40.5,z:44.5},{x:6.5,z:60.5},{x:40.5,z:70.5},{x:20.5,z:37.5},{x:56.5,z:47.5}];let n=t[0],i=-1;for(let r=0;r<6;r++){const a=t[Math.floor(this.r()*t.length)];let o=1e9;for(const c of this.players)c!==e&&c.alive&&(o=Math.min(o,Math.hypot(c.x-a.x,c.z-a.z)));o>i&&(i=o,n=a)}if(e.alive=!0,e.hp=100,e.armor=100,e.helmet=!0,e.x=e.px=n.x,e.z=e.pz=n.z,e.y=e.py=this.world.top(n.x,n.z),e.vx=e.vy=e.vz=0,e.spawnProt=this.time+1.5,e.yaw=this.openYaw(n.x,n.z),e.input.yaw=e.yaw,e.secondary||(e.secondary=this.newGun(e.squad?"krabbe":"moewe",e)),e.primary)e.primary.ammo=Le[e.primary.id].mag,e.primary.reserve=Le[e.primary.id].reserve;else{const r=e.bot?["lotse","brecher","stint","dorn","kescher","lotse","brecher"]:["lotse"];e.primary=this.newGun(r[Math.floor(this.r()*r.length)],e)}e.secondary.ammo=Le[e.secondary.id].mag,e.slot=1,e.reloading=!1,e.flashEnd=0}newGun(e,t){const n=Le[e];return{id:e,ammo:n.mag,reserve:n.reserve,skin:(t==null?void 0:t.skins[e])??0}}endRound(e,t){var d;if(this.phase==="end"||this.phase==="over")return;const n=((d=this.players.find(h=>this.side(h)===e))==null?void 0:d.squad)??e,i=1-n;this.score[n]++,this.history.push({winner:n,reason:t,side:e}),this.loss[n]=0,this.loss[i]=Math.min(this.loss[i]+1,5);const r=t==="boom"||t==="defuse"?Jt.winObjective:Jt.win,a=Math.min(Jt.lossBase+Jt.lossStep*(this.loss[i]-1),Jt.lossMax);for(const h of this.players){if(h.squad===n)h.money+=r;else{if(t==="time"&&this.side(h)===1&&h.alive)continue;h.money+=a+(this.side(h)===1&&this.res.plantedBy>=0?Jt.plantLossBonus:0)}h.money=Math.min(h.money,Jt.max)}const o=this.players.filter(h=>h.squad===n);let c=o.find(h=>t==="boom"&&h.id===this.res.plantedBy||t==="defuse"&&h.defusing<0)??null;c||(c=o.sort((h,f)=>f.roundKills-h.roundKills||f.roundDamage-h.roundDamage)[0]??null),c&&c.stats.mvp++,this.phase="end",this.phaseEnd=this.time+Gt.end;const l={t:"round",winner:n,side:e,reason:t,mvp:(c==null?void 0:c.id)??-1};this.lastRound=l,this.emit(l);const u={elim:["Alle ausgeschaltet.","All down."],time:["Zeit abgelaufen – die Deichwacht hält.","Time's up – the wardens hold."],boom:["Resonator ausgelöst!","Resonator triggered!"],defuse:["Resonator abgeschaltet!","Resonator shut down!"]}[t];c&&this.radio(c,u[0],u[1])}nextRound(){const e=this.score[0],t=this.score[1],n=e+t;if(e>=this.needed||t>=this.needed){this.phase="over",this.emit({t:"matchEnd"}),this.emit({t:"phase",phase:"over"});return}const i=this.half*2,r=this.cfg.mode==="short"?Rn.short:Rn.long;let a=!1;if(this.overtime===0&&n===this.half)this.swapped=!this.swapped,a=!0,this.emit({t:"half"});else if(this.overtime===0&&n===i&&e===r-1&&t===r-1)this.overtime=1,this.otRound=0,this.needed=r-1+Rn.overtimeRounds/2+1,this.swapped=!this.swapped,a=!0,this.emit({t:"overtime"});else if(this.overtime>0){if(this.otRound++,this.otRound===Rn.overtimeRounds/2){this.swapped=!this.swapped,this.emit({t:"half"});for(const o of this.players)this.strip(o,!0)}this.otRound===Rn.overtimeRounds&&(this.overtime++,this.otRound=0,this.needed+=Rn.overtimeRounds/2,a=!0,this.emit({t:"overtime"}))}if(a)for(const o of this.players)this.strip(o,!1),o.money=this.overtime?Rn.overtimeMoney:Jt.start,this.loss=[0,0];this.startRound()}strip(e,t){e.primary=null,e.secondary=null,e.nades=[],e.armor=0,e.helmet=!1,e.kit=!1,e.alive=!1,t||(e.money=Jt.start)}addBot(e){if(this.cfg.mode==="train"||this.players.filter(r=>!r.dummy).length>=16)return null;const t=new Set(this.players.map(r=>r.name)),n=Ih.find(r=>!t.has(r))??`Bot ${this.nextId}`,i=new Kr(this.nextId++,n,e,!0);return i.money=this.cfg.mode==="dm"?16e3:Jt.start,i.alive=!1,this.players.push(i),this.cfg.mode==="dm"&&this.respawnDm(i),i}kickBot(){const e=this.players.map(n=>n.bot).lastIndexOf(!0);if(e<0)return null;const[t]=this.players.splice(e,1);return this.res.carrier===t.id&&(this.res.carrier=-1),t}restartRound(){if(this.cfg.mode==="dm"||this.cfg.mode==="train"){for(const e of this.players)e.dummy||this.respawnDm(e);return}this.round--;for(const e of this.players)e.alive=!0;this.startRound()}canBuy(e){return(this.cfg.mode==="dm"||this.cfg.mode==="train"||this.phase==="buy")&&e.alive}price(e){return e in Le?Le[e].price:e in Et?Et[e].price:Js[e]}buyable(e,t){if(!this.canBuy(e))return"Kaufphase vorbei";const n=this.side(e),i=this.cfg.mode==="dm"||this.cfg.mode==="train";if(t in Le){const r=Le[t];if(r.team!==void 0&&r.team!==n&&!i)return"Andere Fraktion";if(r.slot==="knife")return"Immer dabei"}if(t==="kit"&&n!==0)return"Nur Deichwacht";if(t==="vest"&&e.armor>=100||t==="vestHelmet"&&e.armor>=100&&e.helmet||t==="kit"&&e.kit)return"Schon vorhanden";if(t in Et){if(e.nades.length>=vl)return"Maximal 4 Bojen";const r=t==="blitz"?2:1;if(e.nades.filter(a=>a===t).length>=r)return"Schon vorhanden"}return!i&&e.money<this.price(t)?"Zu wenig Geld":null}buy(e,t,n=-1){if(this.buyable(e,t))return!1;const i=this.cfg.mode==="dm"||this.cfg.mode==="train";let r=this.price(t);t==="vestHelmet"&&e.armor>=100&&(r=Js.vestHelmet-Js.vest);const a=n>=0?this.players.find(o=>o.id===n&&o.alive&&o.squad===e.squad)??e:e;if(i||(e.money-=r),t in Le){const o=Le[t],c=this.newGun(t,a);o.slot==="primary"?(a.primary&&this.dropGun(a,a.primary),a.primary=c,a===e&&(a.slot=1)):(a.secondary&&this.dropGun(a,a.secondary),a.secondary=c,a===e&&!a.primary&&(a.slot=2))}else t in Et?e.nades.push(t):t==="vest"?e.armor=100:t==="vestHelmet"?(e.armor=100,e.helmet=!0):t==="kit"&&(e.kit=!0);return i||e.bought.push({item:t,price:r,forId:a.id}),this.emit({t:"buy",id:e.id,item:t}),!0}sell(e,t){var a,o;if(this.phase!=="buy")return!1;const n=e.bought.findIndex(c=>c.item===t);if(n<0)return!1;const i=e.bought[n],r=this.players.find(c=>c.id===i.forId)??e;if(t in Le)if(Le[t].slot==="primary"){if(((a=r.primary)==null?void 0:a.id)!==t)return!1;r.primary=null,r.slot===1&&(r.slot=2)}else{if(((o=r.secondary)==null?void 0:o.id)!==t)return!1;r.secondary=this.newGun($r[this.side(r)],r)}else if(t in Et){const c=e.nades.indexOf(t);if(c<0)return!1;e.nades.splice(c,1)}else t==="vest"?e.armor=0:t==="vestHelmet"?(e.armor=0,e.helmet=!1):t==="kit"&&(e.kit=!1);return e.money+=i.price,e.bought.splice(n,1),!0}step(){const e=Gt.tick;this.time+=e,this.tick++,this.sounds=this.sounds.filter(t=>this.time-t.t<3);for(const[t,n]of this.smokeHoles)n<=this.time&&this.smokeHoles.delete(t);if(this.phase==="buy"&&this.time>=this.phaseEnd){this.phase="live",this.phaseEnd=this.time+Gt.round,this.emit({t:"phase",phase:"live"});for(const t of this.players)t.bot&&this.side(t)===1&&t.resonator&&this.radio(t,"Ich habe den Resonator.","I've got the resonator.")}else this.phase==="end"&&this.time>=this.phaseEnd?this.nextRound():this.phase==="live"&&this.time>=this.phaseEnd?this.cfg.mode==="dm"?(this.phase="over",this.emit({t:"matchEnd"})):this.endRound(0,"time"):this.phase==="planted"&&this.time>=this.res.fuseEnd&&this.detonate();this.updateFlood(e);for(const t of this.players)t.px=t.x,t.py=t.y,t.pz=t.z;for(const t of this.players)t.alive?this.updatePlayer(t,e):this.cfg.mode==="dm"&&this.phase==="live"&&this.time-t.deadAt>Gt.dmRespawn?this.respawnDm(t):this.cfg.mode==="train"&&t.dummy&&this.time-t.deadAt>1.5&&(t.alive=!0,t.hp=100,t.armor=t.id%2?100:0);this.separate(),this.updateNades(e),this.updateClouds(),this.updateDrops(e),this.updateResonator(),(this.phase==="live"||this.phase==="planted")&&this.checkElimination(),this.cfg.mode==="dm"&&this.phase==="live"&&this.players.some(t=>t.stats.kills>=this.dmLimit)&&(this.phase="over",this.emit({t:"matchEnd"}));for(const t of this.players)t.prevInput={...t.input}}updateFlood(e){if(this.cfg.mode==="train")return;const t=this.phase==="live"?this.phaseEnd-this.time:this.phase==="planted"?0:1/0,n=this.cfg.mode==="dm"?this.time%180>135:t<=Gt.flood,i=this.world.m.floodTop,r=i-.45-.05;n?this.floodLevel=this.floodLevel<r?r:Math.min(i,this.floodLevel+e*.45/15):this.cfg.mode==="dm"&&(this.floodLevel=this.floodLevel<r?-9:this.floodLevel-e*.05),this.world.flood=this.floodLevel}frozen(){return this.phase==="buy"||this.phase==="over"||this.phase==="warmup"}updatePlayer(e,t){const n=e.input,i=this.world;if(e.yaw=n.yaw,e.pitch=Zr(n.pitch,-1.5,1.5),e.dummy)return e.input.fwd=0,this.physics(e,t,0,0,!1);const r=this.frozen()||e.planting>0||e.defusing>0,a=n.crouch?1:0;e.crouch+=Zr(a-e.crouch,-t/ft.crouchTime,t/ft.crouchTime),!n.crouch&&e.crouch>0&&i.top(e.x,e.z)>e.y+ft.height&&(e.crouch=1);let o=0,c=0;if(!r){const h=Math.sin(e.yaw),f=Math.cos(e.yaw);o=-h*n.fwd+f*n.right,c=-f*n.fwd-h*n.right;const p=Math.hypot(o,c);p>1&&(o/=p,c/=p)}let l=e.maxSpeed();e.slot===1&&e.primary&&Le[e.primary.id].scope&&n.alt&&(l*=.55),n.walk&&(l*=ft.walkShare),e.crouch>.5&&(l*=ft.crouchShare/(n.walk?ft.walkShare:1)),this.time<e.tagEnd&&(l*=1-ft.tagSlow),i.waterAt(e.x,e.z)>e.y+.15&&(l*=ft.waterSlow),this.physics(e,t,o*l,c*l,!r&&n.jump&&!e.prevInput.jump);const u=e.speed();if(e.onGround&&u>.5){e.stepDist+=u*t;const h=(n.walk||e.crouch>.5)&&i.waterAt(e.x,e.z)<=e.y+.1;if(e.stepDist>(h?1.2:1.65)&&(e.stepDist=0,!h)){const f=i.waterAt(e.x,e.z)>e.y+.05,p=f?"water":i.cell(e.x,e.z).mat;this.emit({t:"step",id:e.id,x:e.x,y:e.y,z:e.z,mat:p}),this.sound(e,e.x,e.z,f?ft.stepHear*1.3:ft.stepHear,"step")}}if(!e.alive)return;const d=Math.floor(e.z)*i.w+Math.floor(e.x);if(i.fire[d]>this.time&&e.y<i.top(e.x,e.z)+.6&&this.tick%8===0){const h=this.clouds.find(f=>f.kind==="brand"&&f.cells.includes(d));if(this.damage(e,h?this.byId(h.owner):null,5,"legs","brand",!1,e.x,e.y+.2,e.z),!e.alive)return}if(this.frozen()){this.switchSlot(e);return}this.useAction(e),!(e.planting>0||e.defusing>0)&&(this.switchSlot(e),this.weaponLogic(e,t),n.drop&&!e.prevInput.drop&&this.dropCurrent(e),n.inspect&&!e.prevInput.inspect&&e.drawEnd<this.time&&!e.reloading&&(e.inspectEnd=this.time+2.4,this.emit({t:"inspect",id:e.id})))}physics(e,t,n,i,r){const a=this.world,o=ft.radius,c=a.m.ladders.find(u=>Math.abs(e.x-(u.x+.5))<.9&&Math.abs(e.z-(u.z+.5))<.9);if(e.ladder=!!c&&e.y<c.top+.05&&(e.input.fwd>.1||!e.onGround&&e.y>.1),e.ladder&&c){if(e.vy=e.input.fwd>.1?2.6:e.input.fwd<-.1?-2.6:0,e.vx=n*.3,e.vz=i*.3,e.y=Zr(e.y+e.vy*t,a.top(e.x,e.z),c.top+.06),e.y>=c.top+.05){const u=Math.sin(e.yaw),d=Math.cos(e.yaw);this.tryMove(e,-u*.9,-d*.9,!0)}e.onGround=e.y<=a.top(e.x,e.z)+.01,e.airTop=e.y;return}if(e.onGround){const u=52*t,d=n-e.vx,h=i-e.vz,f=Math.hypot(d,h);f<=u?(e.vx=n,e.vz=i):(e.vx+=d/f*u,e.vz+=h/f*u),r&&(e.vy=ft.jumpVel,e.onGround=!1,e.airTop=e.y,this.emit({t:"jump",id:e.id}),e.input.walk||this.sound(e,e.x,e.z,12,"step"))}else{const u=Math.hypot(e.vx,e.vz),d=Math.max(u,Math.hypot(n,i)*ft.airMax);e.vx+=n*ft.airAccel*t*.18,e.vz+=i*ft.airAccel*t*.18;const h=Math.hypot(e.vx,e.vz);h>d&&h>0&&(e.vx*=d/h,e.vz*=d/h),e.vy-=ft.gravity*t}this.tryMove(e,e.vx*t,0,!1),this.tryMove(e,0,e.vz*t,!1);const l=a.groundUnder(e.x,e.z,o*.7,e.y+.05+(e.onGround?ft.step:0));if(e.onGround&&(l<e.y-.06?(e.onGround=!1,e.vy=0,e.airTop=e.y):e.y=l),!e.onGround){e.y+=e.vy*t,e.airTop=Math.max(e.airTop,e.y);const u=a.groundUnder(e.x,e.z,o*.7,e.y+.2);if(e.y<=u&&e.vy<=0){const d=e.airTop-u;e.y=u,e.vy=0,e.onGround=!0,this.emit({t:"land",id:e.id,hard:d}),d>1.2&&this.sound(e,e.x,e.z,16,"land"),d>ft.fallSafe&&this.damage(e,null,(d-ft.fallSafe)*ft.fallDmgPerM*2.2,"legs","fall",!1,e.x,e.y,e.z)}}}tryMove(e,t,n,i){if(!t&&!n)return;const r=this.world,a=e.x+t,o=e.z+n,c=ft.radius;let l=-1/0;for(const[d,h]of Bv)l=Math.max(l,r.top(a+d*c,o+h*c));const u=e.onGround?ft.step:e.crouch>.5?.55:.12;l<=e.y+u||i?(e.x=a,e.z=o,l>e.y&&(e.onGround||e.vy<=.5)&&(e.y=l,e.onGround||(e.onGround=!0,e.vy=0))):(t&&(e.vx=0),n&&(e.vz=0))}separate(){const e=this.players.filter(t=>t.alive);for(let t=0;t<e.length;t++)for(let n=t+1;n<e.length;n++){const i=e[t],r=e[n],a=r.x-i.x,o=r.z-i.z,c=Math.hypot(a,o),l=ft.radius*2;if(c<l&&Math.abs(i.y-r.y)<1.6){const u=(l-c)/2+.001,d=c>1e-4?a/c:1,h=c>1e-4?o/c:0;this.nudge(i,-d*u,-h*u),this.nudge(r,d*u,h*u)}}}nudge(e,t,n){if(e.dummy)return;this.world.groundUnder(e.x+t,e.z+n,ft.radius,e.y+ft.step)<=e.y+ft.step&&this.world.top(e.x+t,e.z+n)<=e.y+ft.step&&(e.x+=t,e.z+=n)}switchSlot(e){const t=e.input;let n=t.slot;if(n===4&&t.nade&&e.nades.includes(t.nade)&&(e.slot!==4||e.nade!==t.nade)){e.nade=t.nade,this.setSlot(e,4);return}!n||n===e.slot||n===1&&!e.primary||n===2&&!e.secondary||n===4&&!e.nades.length||n===5&&!e.resonator||(n===4&&(e.nade=e.nades[0]),this.setSlot(e,n))}setSlot(e,t){e.slot=t,e.reloading=!1,e.inspectEnd=0,e.shots=0;const n=e.gun();e.drawEnd=this.time+(n?Le[n.id].draw:.45),this.emit({t:"draw",id:e.id,w:n==null?void 0:n.id})}inaccuracy(e){const t=e.gun();if(!t)return 0;const n=Le[t.id],i=e.speed(),r=n.moveSpeed,a=Zr((i-r*.34)/(r*.66),0,1);let o=n.spread.base+n.spread.move*a+e.spreadFire;return!e.onGround&&!e.ladder&&(o+=n.spread.air),e.crouch>.5&&e.onGround&&(o*=n.spread.crouch),n.scope&&!e.input.alt&&(o+=4.5),o}weaponLogic(e,t){const n=e.input,i=e.gun(),r=this.time;if(e.spreadFire=i?e.spreadFire*Math.exp(-Le[i.id].spread.recover*t):0,(!n.fire||r-e.lastFire>.45)&&(e.punchP*=Math.exp(-t*6.5),e.punchY*=Math.exp(-t*6.5),r-e.lastFire>.3&&(e.shots=Math.max(0,e.shots-t*24))),e.slot===4)return this.grenadeLogic(e);if(e.slot===5){n.fire&&(e.input.use=!0);return}if(!i)return;const o=Le[i.id];if(r<e.drawEnd)return;if(e.reloading)if(o.shellReload)if(r>=e.reloadAdd&&i.reserve>0&&i.ammo<o.mag&&(i.ammo++,i.reserve--,e.reloadAdd=r+o.reload,(i.ammo>=o.mag||i.reserve<=0)&&(e.reloading=!1)),n.fire&&i.ammo>0)e.reloading=!1;else return;else{if(e.reloadAdd>0&&r>=e.reloadAdd){const u=o.mag-i.ammo,d=this.cfg.infiniteAmmo?u:Math.min(u,i.reserve);i.ammo+=d,this.cfg.infiniteAmmo||(i.reserve-=d),e.reloadAdd=0}if(r>=e.reloadEnd)e.reloading=!1;else return}if((n.reload&&!e.prevInput.reload||i.ammo===0&&n.fire&&o.mag>0)&&o.mag>0&&i.ammo<o.mag&&(i.reserve>0||this.cfg.infiniteAmmo)){e.reloading=!0,e.inspectEnd=0,e.shots=0,o.shellReload?e.reloadAdd=r+o.reload*.9:(e.reloadEnd=r+o.reload,e.reloadAdd=r+o.reload*o.reloadAt),this.emit({t:"reload",id:e.id,w:i.id}),this.sound(e,e.x,e.z,9,"reload");return}if(o.kind==="knife"){if(r>=e.nextFire&&(n.fire||n.alt)){const u=n.alt&&!n.fire;e.nextFire=r+(u?1:.45),e.knifeSwing=r,e.inspectEnd=0,this.emit({t:"knife",id:e.id,hard:u?1:0}),this.knife(e,u)}return}const l=n.fire&&!e.prevInput.fire;if(n.fire&&r>=e.nextFire&&(o.auto||l||e.triggerHeld===!1)){if(i.ammo<=0){l&&this.emit({t:"empty",id:e.id,w:i.id});return}o.auto||(e.triggerHeld=!0),this.fire(e,i),e.nextFire=r+60/o.rpm,e.inspectEnd=0}n.fire||(e.triggerHeld=!1)}fire(e,t){const n=Le[t.id];this.cfg.infiniteAmmo?t.ammo>1&&t.ammo--:t.ammo--;const i=this.inaccuracy(e)*yo,r=n.recoil[Math.min(Math.floor(e.shots),n.recoil.length-1)],a=e.pitch+e.punchP*yo*2,o=e.yaw-e.punchY*yo*2;for(let c=0;c<n.pellets;c++){const l=this.r()*Math.PI*2,u=Math.sqrt(this.r())*i*(n.pellets>1?1:.5+this.r()*.5),d=a+Math.sin(l)*u,h=o+Math.cos(l)*u,f=Math.cos(d),p=-Math.sin(h)*f,g=Math.sin(d),m=-Math.cos(h)*f;this.bullet(e,t.id,e.x,e.eye,e.z,p,g,m,c===0)}e.punchP+=r[0]*n.kick*.5+(this.r()-.5)*n.recoilRandom,e.punchY+=r[1]*.5+(this.r()-.5)*n.recoilRandom,e.shots++,e.spreadFire+=n.spread.fire,e.lastFire=this.time,n.silent?this.sound(e,e.x,e.z,26,"shot"):this.sound(e,e.x,e.z,60,"shot")}bullet(e,t,n,i,r,a,o,c,l){const u=Le[t];let d=u.penetration,h=1,f=n,p=i,g=r,m=0,x=!1;const _=new Set;for(let y=0;y<4;y++){const M=this.world.trace(f,p,g,a,o,c,140-m);y===0&&this.tearSmoke(f,g,a,c,Math.min(M.dist,40));let E=null;for(const O of this.players){if(!O.alive||O===e||_.has(O.id))continue;const I=Gv(O,f,p,g,a,o,c);I&&I.t<M.dist&&(!E||I.t<E.t)&&(E={p:O,t:I.t,zone:I.zone})}if(E){const O=m+E.t,I=O>u.range?Math.max(.25,1-(O-u.range)/10*u.falloff):1,U=f+a*E.t,P=p+o*E.t,B=g+c*E.t;if(l&&this.emit({t:"shot",id:e.id,w:t,x:n,y:i,z:r,ex:U,ey:P,ez:B,mat:"body",nx:-a,ny:-o,nz:-c,silent:!!u.silent}),l=!1,(this.enemies(e,E.p)||this.cfg.friendlyFire)&&this.damage(E.p,e,u.damage*I*h,E.zone,t,x,U,P,B),_.add(E.p.id),h*=.6,y===3)return;continue}const w=f+a*M.dist,v=p+o*M.dist,S=g+c*M.dist;if(l?(this.emit({t:"shot",id:e.id,w:t,x:n,y:i,z:r,ex:w,ey:v,ez:S,mat:M.mat,nx:M.normal[0],ny:M.normal[1],nz:M.normal[2],silent:!!u.silent}),l=!1):M.mat&&this.emit({t:"shot",id:-1,w:t,x:w,y:v,z:S,ex:w,ey:v,ez:S,mat:M.mat,nx:M.normal[0],ny:M.normal[1],nz:M.normal[2],silent:!0}),!(M.mat==="wood"||M.mat==="metal"||M.mat==="grate")||d<=0||M.cell<0)return;d--,x=!0,h*=M.mat==="wood"?.7:.5;let C=M.dist+.02,D=!1;for(let O=0;O<60;O++){C+=.04;const I=f+a*C,U=p+o*C,P=g+c*C;if(Math.floor(P)*this.world.w+Math.floor(I)!==M.cell||U>M.top){D=C-M.dist<1.3;break}}if(!D)return;m+=C,f+=a*C,p+=o*C,g+=c*C}}tearSmoke(e,t,n,i,r){const a=this.world,o=Math.hypot(n,i)||1;for(let c=.5;c<r;c+=.7){const l=Math.floor(t+i/o*c)*a.w+Math.floor(e+n/o*c);a.smoke[l]>0&&this.smokeHoles.set(l,this.time+.5)}}smokeBlocks(e,t,n,i,r,a){const o=this.world,c=Math.hypot(i-e,a-n);let l=0;for(let u=.4;u<c;u+=.5){const d=u/c,h=e+(i-e)*d,f=n+(a-n)*d,p=t+(r-t)*d,g=Math.floor(f)*o.w+Math.floor(h);if(o.smoke[g]>0&&!this.smokeHoles.has(g)&&p<o.m.cells[g].top+3.4&&(l+=.5,l>.9))return!0}return!1}knife(e,t){const n=-Math.sin(e.yaw),i=-Math.cos(e.yaw);let r=null,a=1.7;for(const l of this.players){if(!l.alive||l===e||!this.enemies(e,l))continue;const u=l.x-e.x,d=l.z-e.z,h=Math.hypot(u,d);h>a||Math.abs(l.y-e.y)>1.2||(u*n+d*i)/(h||1)<.55||this.world.los(e.x,e.eye,e.z,l.x,l.y+1.1,l.z,!1)&&(r=l,a=h)}if(!r)return;const o=-Math.sin(r.yaw)*n+-Math.cos(r.yaw)*i>.45,c=t?o?180:65:o?90:35;this.damage(r,e,c,"chest","messer",!1,r.x,r.y+1.2,r.z)}damage(e,t,n,i,r,a,o,c,l){if(!e.alive||this.phase==="over"||this.time<e.spawnProt)return;let u=n*(r in Le?Iv[i]:1),d=!1;const h=r in Le?Le[r]:null;if((i==="head"?e.helmet:i!=="legs"&&e.armor>0)&&r!=="fall"&&r!=="brand"){let m=h?h.armorPen:.55;i==="head"&&(h!=null&&h.headOneShotHelmet)&&(m=1);const x=u*m;e.armor=Math.max(0,e.armor-(u-x)*.5),u=x,d=!0,e.armor<=0&&(e.helmet=!1)}h!=null&&h.bodyLethal&&(i==="chest"||i==="stomach"||i==="head")&&(u=Math.max(u,150)),u=Math.round(u);const p=Math.min(u,e.hp);e.hp-=u,e.tagEnd=this.time+ft.tagTime,i!=="legs"&&(e.vx*=.6,e.vz*=.6),t&&t!==e&&(e.hurtBy.set(t.id,(e.hurtBy.get(t.id)??0)+p),e.lastHurtBy=t.id,t.stats.damage+=p,t.roundDamage+=p);const g=e.hp<=0;this.emit({t:"hit",victim:e.id,attacker:(t==null?void 0:t.id)??-1,dmg:p,zone:i,x:o,y:c,z:l,killed:g,armor:d}),g&&this.kill(e,t,r,i==="head",a)}kill(e,t,n,i,r){e.alive=!1,e.hp=0,e.deadAt=this.time,e.stats.deaths++,e.planting=0,e.defusing=0,!t&&e.lastHurtBy>=0&&n==="fall"&&(t=this.byId(e.lastHurtBy));let a=-1;for(const[l,u]of e.hurtBy)if(u>=40&&l!==(t==null?void 0:t.id)){const d=this.byId(l);d&&d.squad!==e.squad&&(d.stats.assists++,a=l)}if(t&&t!==e)if(this.enemies(t,e)){t.stats.kills++,t.roundKills++,i&&t.stats.hs++;const l=n in Le?Le[n].killReward:300;this.cfg.mode!=="dm"&&(t.money=Math.min(Jt.max,t.money+l))}else this.cfg.mode!=="dm"&&(t.stats.kills--,t.money=Math.max(0,t.money-300));if(this.emit({t:"kill",killer:(t==null?void 0:t.id)??-1,victim:e.id,w:n,head:i,wall:r,assist:a}),this.cfg.mode==="train")return;const o=e.primary??(e.secondary&&e.secondary.id!==$r[0]&&e.secondary.id!==$r[1]?e.secondary:null);o&&this.drops.push({id:this.nextId++,gun:{...o},res:!1,x:e.x,y:e.y+1,z:e.z,vy:0,t:this.time}),e.resonator&&(e.resonator=!1,this.res.state="dropped",this.res.carrier=-1,this.drops.push({id:this.nextId++,gun:null,res:!0,x:e.x,y:e.y+1,z:e.z,vy:0,t:this.time})),e.primary=null,e.nades=[],this.cfg.mode!=="dm"&&(e.secondary=null,e.armor=0,e.helmet=!1,e.kit=!1);const c=this.players.find(l=>l.alive&&l.bot&&l.squad===e.squad);if(c&&t&&this.r()<.6){const l=this.world.zoneName(t.x,t.z),u=this.world.zoneName(t.x,t.z,!0);this.radio(c,`${e.name} ist gefallen – Gegner ${l?"bei "+l:"in der Nähe"}.`,`${e.name} is down – enemy ${u?"at "+u:"close"}.`)}}dropGun(e,t){this.drops.push({id:this.nextId++,gun:{...t},res:!1,x:e.x-Math.sin(e.yaw)*.8,y:e.eye,z:e.z-Math.cos(e.yaw)*.8,vy:1.5,t:this.time})}dropCurrent(e){e.slot===1&&e.primary?(this.dropGun(e,e.primary),e.primary=null,this.setSlot(e,2)):e.slot===2&&e.secondary&&e.primary?(this.dropGun(e,e.secondary),e.secondary=null,this.setSlot(e,1)):e.slot===5&&e.resonator&&(e.resonator=!1,this.res.state="dropped",this.res.carrier=-1,this.drops.push({id:this.nextId++,gun:null,res:!0,x:e.x-Math.sin(e.yaw),y:e.eye,z:e.z-Math.cos(e.yaw),vy:1,t:this.time}),this.setSlot(e,e.primary?1:2))}updateDrops(e){for(const t of this.drops){const n=this.world.top(t.x,t.z);if(t.y>n&&(t.vy-=9.81*e,t.y=Math.max(n,t.y+t.vy*e)),!(this.time-t.t<.6))for(const i of this.players){if(!i.alive||i.dummy||Math.hypot(i.x-t.x,i.z-t.z)>.9||Math.abs(i.y-t.y)>1.5)continue;if(t.res){this.side(i)===1&&this.cfg.mode!=="dm"&&(i.resonator=!0,this.res.state="carried",this.res.carrier=i.id,t.t=1/0,this.emit({t:"pickup",id:i.id}),i.bot&&this.radio(i,"Resonator aufgenommen.","Picked up the resonator."));continue}if(!t.gun)continue;const r=Le[t.gun.id].slot,a=i.input.use&&!i.prevInput.use;if(r==="primary"&&(!i.primary||a)?(i.primary&&this.dropGun(i,i.primary),i.primary=t.gun,t.t=1/0,i.slot!==4&&this.setSlot(i,1),this.emit({t:"pickup",id:i.id,w:t.gun.id})):r==="secondary"&&(!i.secondary||a)&&(i.secondary&&this.dropGun(i,i.secondary),i.secondary=t.gun,t.t=1/0,this.emit({t:"pickup",id:i.id,w:t.gun.id})),t.t===1/0)break}}this.drops=this.drops.filter(t=>t.t!==1/0)}grenadeLogic(e){const t=e.input;if((!e.nade||!e.nades.includes(e.nade))&&(e.nade=e.nades[0]??null,!e.nade)){this.setSlot(e,e.primary?1:2);return}if(this.time<e.drawEnd)return;const n=e.prevInput.fire||e.prevInput.alt,i=t.fire||t.alt;if(i){e.triggerHeld=e.triggerHeld||t.fire,e.altHeld=e.altHeld||t.alt;return}if(n&&!i){const r=e.triggerHeld&&e.altHeld?.62:e.triggerHeld?1:.33;e.triggerHeld=e.altHeld=!1,this.throwNade(e,e.nade,r)}}throwNade(e,t,n){const i=e.nades.indexOf(t);if(i<0)return;e.nades.splice(i,1);const r=4+13*n,a=e.pitch+.08,o=Math.cos(a),c=-Math.sin(e.yaw)*o,l=Math.sin(a),u=-Math.cos(e.yaw)*o;this.nades.push({id:this.nextId++,kind:t,owner:e.id,x:e.x+c*.4,y:e.eye-.1,z:e.z+u*.4,vx:c*r+e.vx*.6,vy:l*r+e.vy*.4,vz:u*r+e.vz*.6,t0:this.time,rest:!1,restT:0,done:!1}),this.emit({t:"throw",id:e.id,kind:t}),e.nextFire=this.time+.4;const d={nebel:["Nebel raus!","Smoke out!"],blitz:["Blitz!","Flash out!"],spreng:["Sprengboje!","Frag out!"],brand:["Brandöl!","Fire out!"],koeder:["Köder liegt.","Decoy out."]};e.bot&&this.r()<.5&&this.radio(e,d[t][0],d[t][1]),e.nade=e.nades[0]??null,e.nade?e.drawEnd=this.time+.5:this.setSlot(e,e.primary?1:2)}predictThrow(e,t){const n=[],i=4+13*t,r=e.pitch+.08,a=Math.cos(r),o={id:0,kind:"spreng",owner:e.id,x:e.x-Math.sin(e.yaw)*a*.4,y:e.eye-.1,z:e.z-Math.cos(e.yaw)*a*.4,vx:-Math.sin(e.yaw)*a*i,vy:Math.sin(r)*i,vz:-Math.cos(e.yaw)*a*i,t0:0,rest:!1,restT:0,done:!1};for(let c=0;c<192&&!o.rest;c++)this.moveNade(o,Gt.tick,!1),c%3===0&&n.push([o.x,o.y,o.z]);return n}moveNade(e,t,n){if(e.rest)return;const i=this.world;e.vy-=9.81*t;const r=3;for(let a=0;a<r;a++){const o=t/r,c=e.x+e.vx*o,l=e.y+e.vy*o,u=e.z+e.vz*o,d=i.top(c,u);if(l<d){const h=e.y>=i.top(c,u)-.02&&e.y>=d;let f=!1;if(h?(e.vy=-e.vy*.38,e.vx*=.72,e.vz*=.72,e.y=d+.001,f=!0):(i.top(c,e.z)>e.y&&(e.vx=-e.vx*.45,f=!0),i.top(e.x,u)>e.y&&(e.vz=-e.vz*.45,f=!0),f||(e.vx=-e.vx*.45,e.vz=-e.vz*.45)),n&&Math.hypot(e.vx,e.vy,e.vz)>1.4&&this.emit({t:"bounce",x:e.x,y:e.y,z:e.z,kind:e.kind}),Math.abs(e.vy)<.6&&Math.hypot(e.vx,e.vz)<.5&&e.y<=i.top(e.x,e.z)+.02){e.rest=!0,e.vx=e.vy=e.vz=0;return}continue}e.x=c,e.y=l,e.z=u}}updateNades(e){for(const t of this.nades){this.moveNade(t,e,!0),t.rest&&!t.restT&&(t.restT=this.time);const n=Et[t.kind],i=this.time-t.t0;(t.kind==="nebel"?t.rest&&this.time-t.restT>.4||i>4:t.kind==="brand"&&(t.rest||t.vy<0&&t.y<this.world.top(t.x,t.z)+.15)&&i>.3||i>n.fuse)&&(t.done=!0,this.pop(t))}this.nades=this.nades.filter(t=>!t.done)}pop(e){var i,r;const t=this.world,n=this.byId(e.owner);if(this.emit({t:"pop",kind:e.kind,x:e.x,y:e.y,z:e.z,id:e.id}),this.sound(n,e.x,e.z,40,"nade"),e.kind==="nebel"){const a=t.fillSmoke(e.x,e.z,Et.nebel.radius,e.id%6e4+1);this.clouds.push({id:e.id%6e4+1,kind:"nebel",x:e.x,y:e.y,z:e.z,cells:a,end:this.time+Et.nebel.duration,owner:e.owner});for(const o of a)t.fire[o]=0}else if(e.kind==="brand"){const o=t.fillSmoke(e.x,e.z,Et.brand.radius,0).filter(c=>Math.abs(t.m.cells[c].top-t.top(e.x,e.z))<.6&&!(t.smoke[c]>0)&&!t.inFlood(c%t.w,Math.floor(c/t.w))||t.inFlood(c%t.w,Math.floor(c/t.w))&&t.flood<-1);for(const c of o)t.fire[c]=this.time+Et.brand.duration;this.clouds.push({id:e.id,kind:"brand",x:e.x,y:e.y,z:e.z,cells:o,end:this.time+Et.brand.duration,owner:e.owner})}else if(e.kind==="spreng"){for(const a of this.players){if(!a.alive)continue;const o=Math.hypot(a.x-e.x,a.y+1-e.y,a.z-e.z);if(o>Et.spreng.radius||!t.los(e.x,e.y+.3,e.z,a.x,a.y+1,a.z,!1)&&!t.los(e.x,e.y+.3,e.z,a.x,a.eye,a.z,!1))continue;const c=98*Math.pow(1-o/Et.spreng.radius,1.4);n&&!this.enemies(n,a)&&n!==a&&!this.cfg.friendlyFire||this.damage(a,n,a.armor>0?c*.6:c,"chest","spreng",!1,a.x,a.y+1,a.z)}for(const a of this.clouds)if(a.kind==="nebel")for(const o of a.cells){const c=o%t.w+.5,l=Math.floor(o/t.w)+.5;Math.hypot(c-e.x,l-e.z)<3.2&&this.smokeHoles.set(o,this.time+1.8)}}else if(e.kind==="blitz")for(const a of this.players){if(!a.alive)continue;const o=e.x-a.x,c=e.y+.1-a.eye,l=e.z-a.z,u=Math.hypot(o,c,l);if(u>Et.blitz.radius||!t.los(a.x,a.eye,a.z,e.x,e.y+.15,e.z,!0))continue;const d=Math.cos(a.pitch),h=-Math.sin(a.yaw)*d,f=Math.sin(a.pitch),p=-Math.cos(a.yaw)*d,g=(o*h+c*f+l*p)/(u||1),m=g>.5?1:g>0?.55:g>-.4?.18:.06,x=Math.min(1,m*(1-u/Et.blitz.radius)*1.6);x<.05||(a.flashStart=this.time,a.flashEnd=this.time+.4+Et.blitz.duration*1.6*x,a.flashPower=x,this.emit({t:"flash",id:a.id,power:x}))}else if(e.kind==="koeder"){const a=((i=n==null?void 0:n.primary)==null?void 0:i.id)??((r=n==null?void 0:n.secondary)==null?void 0:r.id)??"krabbe";this.clouds.push({id:e.id,kind:"brand",x:e.x,y:e.y,z:e.z,cells:[],end:this.time,owner:e.owner});const o={x:e.x,y:e.y,z:e.z,w:a,until:this.time+Et.koeder.duration,next:this.time};this.decoys.push(o)}}updateClouds(){const e=this.world;for(const t of this.clouds)if(t.end<=this.time)if(t.kind==="nebel")e.clearSmoke(t.cells,t.id);else for(const n of t.cells)e.fire[n]<=this.time+.01&&(e.fire[n]=0);this.clouds=this.clouds.filter(t=>t.end>this.time);for(const t of this.clouds)t.kind==="brand"&&(t.cells=t.cells.filter(n=>e.smoke[n]>0?(e.fire[n]=0,!1):!0),t.cells.length||(t.end=this.time));for(const t of this.decoys)this.time>=t.next&&this.time<t.until&&(t.next=this.time+.18+this.r()*(this.r()<.3?.9:.25),this.emit({t:"decoy",x:t.x,y:t.y,z:t.z,w:t.w}),this.sounds.push({x:t.x,z:t.z,t:this.time,side:0,id:-2,r:45,kind:"shot"}));this.decoys=this.decoys.filter(t=>t.until>this.time)}useAction(e){const t=e.input,n=this.side(e),i=this.time;if(this.cfg.mode==="dm"||this.cfg.mode==="train")return;const r=t.use||e.slot===5&&t.fire;if(n===1&&e.resonator&&this.phase==="live"){const a=this.world.site(e.x,e.z);if(r&&a&&e.onGround){e.planting||(e.planting=i,this.emit({t:"plantStart",id:e.id,site:a}),this.sound(e,e.x,e.z,14,"res")),e.vx=e.vz=0,i-e.planting>=Gt.plant&&(e.planting=0,e.resonator=!1,e.stats.plants++,e.money=Math.min(Jt.max,e.money+Jt.plantDefuse),this.res={state:"planted",carrier:-1,x:e.x,y:e.y,z:e.z,site:a,fuseEnd:i+Gt.fuse,beep:i,plantedBy:e.id},this.phase="planted",this.emit({t:"plant",id:e.id,site:a}),this.emit({t:"phase",phase:"planted"}),this.radio(e,`Resonator sitzt an ${a}!`,`Resonator planted at ${a}!`),e.slot===5&&this.setSlot(e,e.primary?1:2));return}e.planting=0}else e.planting=0;if(n===0&&this.phase==="planted"&&this.res.state==="planted"){const a=Math.hypot(e.x-this.res.x,e.z-this.res.z);if(r&&a<1.4&&Math.abs(e.y-this.res.y)<1.2){if(e.defusing||(e.defusing=i,this.emit({t:"defuseStart",id:e.id}),this.sound(e,e.x,e.z,14,"res"),e.bot&&this.radio(e,"Ich schalte ab – deckt mich!","Shutting it down – cover me!")),e.vx=e.vz=0,i-e.defusing>=(e.kit?Gt.defuseKit:Gt.defuse)&&i<this.res.fuseEnd){e.defusing=-1,e.stats.defuses++,e.money=Math.min(Jt.max,e.money+Jt.plantDefuse),this.res.state="defused",this.emit({t:"defused",id:e.id}),this.endRound(0,"defuse"),e.defusing=-1;return}return}}e.defusing>0&&(e.defusing=0)}updateResonator(){const e=this.res;if(e.state==="carried"){const t=this.byId(e.carrier);t&&(e.x=t.x,e.y=t.y,e.z=t.z)}if(e.state==="dropped"){const t=this.drops.find(n=>n.res);t&&(e.x=t.x,e.y=t.y,e.z=t.z)}if(e.state==="planted"){const t=e.fuseEnd-this.time,n=t>20?1:t>10?2:t>5?4:8;this.time>=e.beep&&(e.beep=this.time+1/n,this.emit({t:"beep",x:e.x,y:e.y,z:e.z,rate:n}),this.sounds.push({x:e.x,z:e.z,t:this.time,side:1,id:-3,r:30,kind:"res"}))}}detonate(){const e=this.res;e.state="exploded",this.emit({t:"boom",x:e.x,y:e.y,z:e.z});for(const t of this.players){if(!t.alive)continue;const n=Math.hypot(t.x-e.x,t.z-e.z);n<18&&this.damage(t,null,500*Math.pow(1-n/18,1.2)+(n<9?100:0),"chest","boom",!1,t.x,t.y+1,t.z)}this.endRound(1,"boom")}checkElimination(){if(this.cfg.mode==="dm"||this.cfg.mode==="train")return;const e=this.players.some(n=>n.alive&&this.side(n)===1);this.players.some(n=>n.alive&&this.side(n)===0)?!e&&this.phase==="live"&&this.endRound(0,"elim"):this.endRound(1,"elim")}byId(e){return this.players.find(t=>t.id===e)??null}canSee(e,t,n=.25){if(!t.alive||this.time<e.flashEnd-.3)return!1;const i=t.x-e.x,r=t.z-e.z,a=Math.hypot(i,r);if(a<.01)return!0;const o=-Math.sin(e.yaw),c=-Math.cos(e.yaw);if((i*o+r*c)/a<n&&a>2.5)return!1;const l=[t.y+t.height-.12,t.y+t.height*.62,t.y+.35];for(const u of l)if(this.world.los(e.x,e.eye,e.z,t.x,u,t.z,!1)&&!this.smokeBlocks(e.x,e.eye,e.z,t.x,u,t.z))return!0;return!1}}const Bv=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];function Gv(s,e,t,n,i,r,a){const o=s.height,c=s.y+o-.14,l=.15;let u=null;{const f=e-s.x,p=t-c,g=n-s.z,m=f*i+p*r+g*a,x=f*f+p*p+g*g-l*l,_=m*m-x;if(_>=0){const y=-m-Math.sqrt(_);y>0&&(u={t:y,zone:"head"})}}const d=.3,h=i*i+a*a;if(h>1e-6){const f=e-s.x,p=n-s.z,g=f*i+p*a,m=f*f+p*p-d*d,x=g*g-h*m;if(x>=0){const _=Math.sqrt(x);for(const y of[(-g-_)/h,(-g+_)/h]){if(y<=0)continue;const M=t+r*y,E=s.y+o-.28;if(M<s.y||M>E)continue;const w=(M-s.y)/o;let v=w<.47?"legs":w<.6?"stomach":"chest";if(v==="chest"){const S=e+i*y-s.x,L=n+a*y-s.z;Math.abs(S*Math.cos(s.yaw)-L*Math.sin(s.yaw))>.2&&(v="arm")}(!u||y<u.t)&&(u={t:y,zone:v});break}}}return u}const cd={pistol:["Pistole","Pistol"],smg:["Maschinenpistole","SMG"],shotgun:["Schrotflinte","Shotgun"],rifle:["Sturmgewehr","Rifle"],sniper:["Scharfschützengewehr","Sniper rifle"],mg:["Maschinengewehr","Machine gun"],knife:["Nahkampf","Melee"]},la={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class Rs{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Hv=new Ia(-1,1,1,-1,0,1);class Vv extends Tt{constructor(){super(),this.setAttribute("position",new rt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new rt([0,2,0,0,2,0],2))}}const Wv=new Vv;class Zl{constructor(e){this._mesh=new Se(Wv,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Hv)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class Xv extends Rs{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof an?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=lr.clone(e.uniforms),this.material=new an({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Zl(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class Dh extends Rs{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){const i=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}}class qv extends Rs{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class jv{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){const n=e.getSize(new re);this._width=n.width,this._height=n.height,t=new ln(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:on}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Xv(la),this.copyPass.material.blending=Pi,this.timer=new Cp}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());const t=this.renderer.getRenderTarget();let n=!1;for(let i=0,r=this.passes.length;i<r;i++){const a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),a.needsSwap){if(n){const o=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),c.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}Dh!==void 0&&(a instanceof Dh?n=!0:a instanceof qv&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){const t=this.renderer.getSize(new re);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;const n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Yv extends Rs{constructor(e,t,n=null,i=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Ke}render(e,t,n){const i=e.autoClear;e.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=i}}const $v={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Ke(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};class bs extends Rs{constructor(e,t=1,n,i){super(),this.strength=t,this.radius=n,this.threshold=i,this.resolution=e!==void 0?new re(e.x,e.y):new re(256,256),this.clearColor=new Ke(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new ln(r,a,{type:on,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){const d=new ln(r,a,{type:on,depthBuffer:!1});d.texture.name="UnrealBloomPass.h"+u,d.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(d);const h=new ln(r,a,{type:on,depthBuffer:!1});h.texture.name="UnrealBloomPass.v"+u,h.texture.generateMipmaps=!1,this.renderTargetsVertical.push(h),r=Math.round(r/2),a=Math.round(a/2)}const o=$v;this.highPassUniforms=lr.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new an({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];const c=[6,10,14,18,22];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(c[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new re(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const l=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=l,this.bloomTintColors=[new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=lr.clone(la.uniforms),this.blendMaterial=new an({uniforms:this.copyUniforms,vertexShader:la.vertexShader,fragmentShader:la.fragmentShader,premultipliedAlpha:!0,blending:mi,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Ke,this._oldClearAlpha=1,this._basic=new Li,this._fsQuad=new Zl(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),i=Math.round(t/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new re(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(e,t,n,i,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let o=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this._fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[c].uniforms.direction.value=bs.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[c]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=bs.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[c]),e.clear(),this._fsQuad.render(e),o=this.renderTargetsVertical[c];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=a}_getSeparableBlurMaterial(e){const t=[],n=e/3;for(let a=0;a<e;a++)t.push(.39894*Math.exp(-.5*a*a/(n*n))/n);const i=[],r=[];for(let a=1;a<e;a+=2){const o=t[a],c=a+1<e?t[a+1]:0,l=o+c;i.push((a*o+(a+1)*c)/l),r.push(l)}return new an({defines:{KERNEL_PAIRS:i.length},uniforms:{colorTexture:{value:null},invSize:{value:new re(.5,.5)},direction:{value:new re(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:i},gaussianWeights:{value:r}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new an({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}}bs.BlurDirectionX=new re(1,0);bs.BlurDirectionY=new re(0,1);function Kv(s){const t=s.w*4,n=s.d*4;let i=new Float32Array(t*n),r=new Float32Array(t*n);for(let l=0;l<n;l++)for(let u=0;u<t;u++){const d=s.m.cells[Math.floor(l/4)*s.w+Math.floor(u/4)];i[l*t+u]=d.ch==="w"?0:Math.min(1,Math.max(0,d.top/1.1))}const a=3;for(let l=0;l<2;l++){for(let u=0;u<n;u++)for(let d=0;d<t;d++){let h=0;for(let f=-a;f<=a;f++)h+=i[u*t+Math.min(t-1,Math.max(0,d+f))];r[u*t+d]=h/(2*a+1)}for(let u=0;u<n;u++)for(let d=0;d<t;d++){let h=0;for(let f=-a;f<=a;f++)h+=r[Math.min(n-1,Math.max(0,u+f))*t+d];i[u*t+d]=h/(2*a+1)}}const o=new Uint8Array(t*n);for(let l=0;l<o.length;l++)o[l]=i[l]*255;const c=new Ol(o,t,n,Ca);return c.magFilter=c.minFilter=rn,c.unpackAlignment=1,c.needsUpdate=!0,c}const Zv=`
varying vec3 vWp; varying vec3 vWn; uniform sampler2D uOcc; uniform vec2 uDim;
float npH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float npN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(npH(i), npH(i+vec2(1,0)), f.x), mix(npH(i+vec2(0,1)), npH(i+vec2(1,1)), f.x), f.y); }
float npF(vec2 p){ return npN(p)*0.55 + npN(p*2.13+7.1)*0.28 + npN(p*4.4+3.7)*0.17; }
`,Jv=`
{ vec3 n = normalize(vWn); float side = 1.0 - step(0.5, abs(n.y)); float u = abs(n.x) > 0.5 ? vWp.z : vWp.x, y = vWp.y;
  npOcc = smoothstep(0.22, 0.75, texture2D(uOcc, (vWp.xz + n.xz * 0.55) / uDim).r);
  float big = npF(vec2(u * 0.22 + n.x * 9.0, y * 0.3 + n.z * 5.0)), fine = npF(vec2(u * 2.6, y * 2.6));
  vec3 col = diffuseColor.rgb * (0.78 + big * 0.5);
  // brick for the alley and the lock house
  bool brick = (vWp.x > 36.5 && vWp.x < 46.5 && vWp.z > 48.0 && vWp.z < 88.5) || (vWp.x > 27.5 && vWp.x < 48.5 && vWp.z > 29.5 && vWp.z < 40.5);
  if (brick && side > 0.5) {
    vec2 q = vec2(u / 0.26, y / 0.085); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = fract(q); float id = npH(floor(q));
    vec2 aa = fwidth(vec2(u / 0.26, y / 0.085)); float far = clamp(1.0 - max(aa.x, aa.y) * 1.6, 0.0, 1.0);
    float m = smoothstep(0.0, 0.05 + aa.x, f.x) * smoothstep(0.0, 0.13 + aa.y, f.y);
    vec3 br = mix(vec3(0.24, 0.085, 0.055), vec3(0.36, 0.16, 0.10), mix(0.5, id, far)) * (0.7 + big * 0.7);
    col = mix(vec3(0.24, 0.225, 0.20), br, mix(0.82, m, far)) * (0.85 + fine * 0.3); npFlat = 0.75;
  }
  // painted dado in the colour of the area, chipped at the edges
  vec3 paintC = vWp.z < 35.0 ? (vWp.x < 29.0 ? vec3(0.020, 0.125, 0.145) : vWp.x > 49.0 ? vec3(0.27, 0.060, 0.030) : vec3(0.10, 0.13, 0.14)) : vWp.z > 87.0 ? vec3(0.25, 0.085, 0.04) : vWp.x < 28.0 ? vec3(0.05, 0.16, 0.15) : vec3(0.10, 0.12, 0.12);
  float chip = smoothstep(0.30, 0.37, npF(vec2(u * 1.9, y * 2.3)) + smoothstep(0.0, 0.5, y) * 0.12);
  float band = side * chip * step(y, 1.32), line = side * chip * step(1.32, y) * step(y, 1.40);
  if (!brick) { col = mix(col, paintC * (0.75 + big * 0.55 + fine * 0.12), band * 0.92); col = mix(col, vec3(0.62, 0.40, 0.05) * (0.7 + fine * 0.5), line * 0.85); npGloss = band * 0.3; }
  // rain streaks from the top, splash dirt and algae at the foot
  float streak = smoothstep(0.5, 0.8, npN(vec2(u * 3.1, y * 0.16))) * smoothstep(0.8, 3.5, y); col *= 1.0 - side * streak * 0.38;
  float foot = exp(-max(y, 0.0) * 2.6) * side; col = mix(col, vec3(0.045, 0.060, 0.038), foot * (0.35 + 0.5 * fine));
  diffuseColor.rgb = col * (1.0 - npOcc * 0.45); }
`,Qv=`
{ npOcc = smoothstep(0.02, 0.62, texture2D(uOcc, vWp.xz / uDim).r);
  float big = npF(vWp.xz * 0.13), p = npF(vWp.xz * 0.31 + 17.0) + (npN(vWp.xz * 3.0) - 0.5) * 0.05;
  npFlat = smoothstep(0.575, 0.625, p) * step(0.5, vWn.y); float damp = smoothstep(0.47, 0.60, p);
  diffuseColor.rgb *= (0.72 + big * 0.55) * mix(vec3(1.06, 1.0, 0.94), vec3(0.94, 1.0, 1.05), npN(vWp.xz * 0.07));
  diffuseColor.rgb *= 1.0 - damp * 0.38 - npFlat * 0.25; npGloss = damp * 0.35;
  diffuseColor.rgb *= 1.0 - npOcc * 0.62; }
`,e_=`
{ npOcc = exp(-max(vWp.y, 0.0) * 4.0) * (1.0 - step(0.5, vWn.y)) * 0.8; diffuseColor.rgb *= (0.8 + npF(vWp.xz * 0.9 + vWp.y) * 0.4) * (1.0 - npOcc * 0.6); }
`;function t_(s,e,t,n){return s.onBeforeCompile=i=>{i.uniforms.uOcc={value:t},i.uniforms.uDim={value:new re(n.w,n.d)},i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWp; varying vec3 vWn;`).replace("#include <project_vertex>",`#include <project_vertex>
vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = mat3(modelMatrix) * objectNormal;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
`+Zv).replace("#include <map_fragment>",`#include <map_fragment>
float npOcc = 0.0, npFlat = 0.0, npGloss = 0.0;
`+(e==="wall"?Jv:e==="ground"?Qv:e_)).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor - npGloss, 0.05, 1.0);`+(e==="ground"?" roughnessFactor = mix(roughnessFactor, 0.05, npFlat);":"")).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal = normalize(mix(normal, nonPerturbedNormal, npFlat));`).replace("#include <aomap_fragment>",`#include <aomap_fragment>
reflectedLight.indirectDiffuse *= 1.0 - npOcc * 0.45; reflectedLight.indirectSpecular *= 1.0 - npOcc * 0.8;`)},s.customProgramCacheKey=()=>"np-"+e,s}const ca={value:0},hd=`
uniform float uPost;
vec3 npDisplay(vec3 c, float cap){ if (uPost < 0.5) return c; vec3 y = min(pow(max(c, 0.0), vec3(2.2)), vec3(cap));
  vec3 a = 1.0 - 0.983729 * y, b = 0.0245786 - 0.4329510 * y, k = -0.000090537 - 0.238081 * y;
  return max((-b + sqrt(max(b * b - 4.0 * a * k, 0.0))) / (2.0 * a), 0.0) * 0.6 / 1.05; }
`,Jr={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};class n_ extends Rs{constructor(){super(),this.isOutputPass=!0,this.uniforms=lr.clone(Jr.uniforms),this.material=new Gu({name:Jr.name,uniforms:this.uniforms,vertexShader:Jr.vertexShader,fragmentShader:Jr.fragmentShader}),this._fsQuad=new Zl(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ut.getTransfer(this._outputColorSpace)===Mt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===bl?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===wl?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===El?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Es?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Al?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Rl?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Tl&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}const i_={kaiA:[{x:6,z:80},{x:6,z:50},{x:8,z:37}],pierA:[{x:40,z:78},{x:40,z:50},{x:34,z:40},{x:20,z:37},{x:8,z:36}],midA:[{x:40,z:78},{x:40,z:50},{x:40,z:33},{x:34,z:22},{x:29,z:22}],kanalB:[{x:69,z:86},{x:69,z:52},{x:69,z:40}],unterB:[{x:40,z:78},{x:44,z:48},{x:57,z:47},{x:68,z:44},{x:69,z:39}],midB:[{x:40,z:78},{x:40,z:50},{x:40,z:33},{x:46,z:24},{x:51,z:24}]},So={A:[{x:12.5,z:22.5},{x:16.5,z:18.5},{x:19.5,z:26.5},{x:14.5,z:26.5}],B:[{x:60.5,z:20.5},{x:64.5,z:25.5},{x:67.5,z:21.5},{x:58.5,z:27.5}]},s_={A:[{x:24.5,z:31.5,look:{x:16,z:14}},{x:8.5,z:37.5,look:{x:14,z:22}},{x:21.5,z:29.5,look:{x:28,z:22}},{x:17.5,z:12.5,look:{x:15,z:22}}],B:[{x:69.5,z:41.5,look:{x:63,z:24}},{x:74.5,z:33.5,look:{x:60,z:14}},{x:54.5,z:30.5,look:{x:51,z:24}},{x:66.5,z:36.5,look:{x:62,z:11}}]};class Uh{constructor(e,t){R(this,"p");R(this,"lvl");R(this,"role","support");R(this,"goal",null);R(this,"goalKey","");R(this,"lane",[]);R(this,"laneI",0);R(this,"path",[]);R(this,"pi",0);R(this,"repathAt",0);R(this,"stuckT",0);R(this,"stuckRef",{x:0,z:0});R(this,"unstickUntil",0);R(this,"unstickDir",1);R(this,"jumpNext",!1);R(this,"target",-1);R(this,"reactEnd",0);R(this,"lastSeen",new Map);R(this,"mem",new Map);R(this,"aimVY",0);R(this,"aimVP",0);R(this,"errY",0);R(this,"errP",0);R(this,"headShot",!1);R(this,"burst",0);R(this,"pauseUntil",0);R(this,"strafe",1);R(this,"strafeT",0);R(this,"hold",null);R(this,"holdCrouch",!1);R(this,"lookAt",null);R(this,"lookUntil",0);R(this,"pathLookT",-9);R(this,"pathLookV",null);R(this,"nadePlan",null);R(this,"nadeStage",0);R(this,"nadeT",0);R(this,"nadeAim",null);R(this,"retreat",!1);R(this,"lastCall",0);R(this,"reloadWant",!1);R(this,"waitUntil",0);R(this,"scoped",!1);this.p=e,this.lvl=sd[t]}}class r_{constructor(e,t){R(this,"g");R(this,"brains",new Map);R(this,"level");R(this,"plans",{atk:"rushA",def:"212",site:"A"});R(this,"roundSeen",-1);R(this,"bought",-1);R(this,"liveSeen",-1);R(this,"stats",{stuck:0,repaths:0});this.g=e,this.level=t;for(const n of e.players)n.bot&&this.brains.set(n.id,new Uh(n,t))}addBrain(e){this.brains.set(e.id,new Uh(e,this.level))}update(){const e=this.g;if(e.cfg.mode!=="dm"&&e.round!==this.roundSeen&&e.phase==="buy"&&(this.roundSeen=e.round,this.newRound()),e.phase==="buy"&&this.bought!==e.round&&e.time-(e.phaseEnd-15)>1.2&&(this.bought=e.round,this.buyAll()),e.cfg.mode==="dm"&&this.bought!==1){this.bought=1;for(const t of this.brains.values())t.role="entry"}for(const t of this.brains.values()){const n=t.p;if(!n.alive){n.input={...cr(),yaw:n.yaw,pitch:n.pitch},t.target=-1,t.path=[];continue}this.think(t)}}newRound(){var c;const e=this.g,t=e.r,n=((c=this.brains.values().next().value)==null?void 0:c.lvl.tactics)??1,i=n>=2?["rushA","rushB","splitA","splitB","slowA","slowB","fakeA","fakeB"]:n===1?["rushA","rushB","slowA","slowB","splitA","splitB"]:["rushA","rushB"],r=n>=2?["212","212","stackA","stackB","push"]:["212"];this.plans.atk=i[Math.floor(t()*i.length)],this.plans.def=r[Math.floor(t()*r.length)],this.plans.site=this.plans.atk.endsWith("A")?"A":"B";const a=["entry","support","awp","flank","anchor"];let o=0;for(const l of this.brains.values())l.role=a[o++%5],l.target=-1,l.mem.clear(),l.lastSeen.clear(),l.path=[],l.goal=null,l.goalKey="",l.hold=null,l.retreat=!1,l.nadePlan=null,l.nadeStage=0,l.lane=[],l.laneI=0,l.waitUntil=0,l.scoped=!1,l.errY=l.errP=0;this.assign()}assign(){const e=this.g,t=[...this.brains.values()].filter(h=>e.side(h.p)===1),n=[...this.brains.values()].filter(h=>e.side(h.p)===0),i=this.plans.site,r=i==="A"?"B":"A",a=this.plans.atk,o=h=>h==="A"?["kaiA","pierA","midA"]:["kanalB","unterB","midB"];t.forEach((h,f)=>{let p;a.startsWith("rush")?p=o(i)[f%2]:a.startsWith("split")||a.startsWith("slow")?p=o(i)[f%3]:p=f<2?o(r)[f%2]:o(i)[f%2],h.lane=i_[p].map(m=>({x:m.x+.5,z:m.z+.5})),h.laneI=0,a.startsWith("slow")&&(h.waitUntil=e.phaseEnd-110+15+25+e.r()*10);const g=e.world.m.nadeSpots.filter(m=>m.site===i);if(g.length&&e.r()<h.lvl.nades){const m=g[f%g.length];h.nadePlan={kind:m.kind,from:{x:m.from.x+.5,z:m.from.z+.5},to:{x:m.to.x+.5,z:m.to.z+.5}}}});const c=e.world.m.holds,l=(h,f)=>{const p=c.filter(g=>g.site===h);return p[f%p.length]},u=this.plans.def==="stackA"?["A","A","A","mid","B"]:this.plans.def==="stackB"?["B","B","B","mid","A"]:["A","A","mid","B","B"],d={};n.forEach((h,f)=>{const p=u[f%5];d[p]=(d[p]??0)+1;const g=l(p,d[p]-1);h.hold={x:g.x,z:g.z,look:{x:g.look.x+.5,z:g.look.z+.5}},h.holdCrouch=e.r()<.3}),this.plans.def==="push"&&n[2]&&(n[2].lane=[{x:40.5,z:33.5},{x:40.5,z:45.5}])}buyAll(){const e=this.g;for(const t of[0,1]){const n=[...this.brains.values()].filter(l=>e.side(l.p)===t);if(!n.length)continue;const i=e.players.filter(l=>!l.bot&&e.side(l)===t).map(l=>l.money),r=(n.reduce((l,u)=>l+u.p.money,0)+i.reduce((l,u)=>l+u,0))/(n.length+i.length),a=e.round===1||e.round===e.half+1||n.every(l=>l.p.money<=1e3&&!l.p.primary),o=!a&&r<3100&&n.filter(l=>!l.p.primary).length>=3,c=o&&e.loss[n[0].p.squad]>=3&&r>2100;for(const l of n)this.buy(l,t,a,o&&!c,c)}}buy(e,t,n,i,r){const a=this.g,o=e.p,c=t===0?"lotse":"brecher",l=()=>{for(const u of["blitz","nebel","spreng","brand"])a.r()<.25+e.lvl.nades*.6&&o.money>300&&a.buy(o,u)};if(n){a.r()<.55?a.buy(o,"vest"):(a.buy(o,"blitz"),a.buy(o,"nebel"));return}if(i){o.money>1700&&a.r()<.35&&a.buy(o,"anker");return}if(!o.primary){if(r){a.buy(o,a.r()<.5?"stint":"kescher"),a.buy(o,"vest");return}e.role==="awp"&&o.money>=6200?a.buy(o,"leuchtturm"):e.role==="awp"&&o.money>=3300&&a.r()<.5?a.buy(o,"dorn"):o.money>=3700?a.buy(o,a.r()<.06&&o.money>6e3?"walross":c):o.money>=2400&&a.buy(o,a.r()<.6?"stint":"kescher")}o.money>=1e3?a.buy(o,"vestHelmet"):o.money>=650&&a.buy(o,"vest"),t===0&&o.money>=900&&a.r()<.7&&a.buy(o,"kit"),l()}think(e){const t=this.g,n=e.p,i={...cr(),yaw:n.input.yaw,pitch:n.input.pitch,slot:0,nade:null},r=t.time;if(t.phase==="buy"||t.phase==="over"){n.input=i;return}(t.tick+n.id)%3===0&&this.perceive(e);const a=e.target>=0?t.byId(e.target):null,o=!!a&&a.alive&&(e.lastSeen.get(a.id)??-9)>r-.12,c=this.pickSlot(e,o,a);if(i.slot=c,e.nadeStage>0&&this.doNade(e,i)){n.input=i;return}let l=null,u=null,d=!1;if(o&&a){this.combat(e,a,i),Math.hypot(a.x-n.x,a.z-n.z)<9&&e.lvl.tactics>=1&&(r>e.strafeT&&(e.strafe=-e.strafe,e.strafeT=r+.25+t.r()*.45),i.right=e.strafe),n.input=i,this.after(e,i);return}const h=n.gun();h&&Le[h.id].mag>0&&h.ammo<Le[h.id].mag*.45&&h.reserve>0&&r-Math.max(...e.lastSeen.values(),-9)>1.2&&(i.reload=!0);const f=[...e.mem.entries()].filter(([,m])=>r-m.t<5).sort((m,x)=>x[1].t-m[1].t)[0],p=t.side(n),g=t.res;if(t.cfg.mode==="dm")l=this.dmRoam(e);else if(p===1)if(n.resonator&&t.phase==="live"){const m=this.plans.site;t.world.site(n.x,n.z)?this.siteSafe(e)?(i.use=!0,d=!0,i.crouch=!0):l=this.laneGoal(e)??So[m][0]:l=this.laneGoal(e)??So[m][n.id%4]}else if(g.state==="dropped"&&t.phase==="live")l={x:g.x,z:g.z};else if(t.phase==="planted"&&g.site){const m=s_[g.site][n.id%4];l={x:m.x,z:m.z},Math.hypot(n.x-m.x,n.z-m.z)<1.2&&(u=m.look,d=!0,i.crouch=n.id%2===0)}else r<e.waitUntil&&e.laneI>=1?(d=!0,u=e.lane[Math.min(e.laneI,e.lane.length-1)]):l=this.laneGoal(e)??So[this.plans.site][(n.id+1)%4];else if(t.phase==="planted"&&g.site){const m=Math.hypot(n.x-g.x,n.z-g.z),x=[...e.mem.values()].some(y=>r-y.t<2.5&&Math.hypot(y.x-g.x,y.z-g.z)<14),_=t.players.filter(y=>y.alive&&t.side(y)===0&&y!==n&&Math.hypot(y.x-g.x,y.z-g.z)<25).length;m<1.2&&(!x||g.fuseEnd-r<(n.kit?6:11))?(i.use=!0,i.crouch=!0,d=!0):!x||_>=1||g.fuseEnd-r<15?l={x:g.x,z:g.z}:l={x:g.x+(g.site==="A"?10:-6),z:g.z+8}}else if(e.lane.length&&e.laneI<e.lane.length&&r-t.roundStart<40)l=this.laneGoal(e);else if(e.hold){const m=e.hold;l={x:m.x,z:m.z},Math.hypot(n.x-m.x,n.z-m.z)<.9&&(d=!0,u=this.sweep(e,m.look),i.crouch=e.holdCrouch,i.walk=!0)}if(e.lvl.tactics>=1&&n.hp<30&&f&&!i.use&&t.phase!=="planted"){const m=t.players.filter(x=>x.alive&&x.squad===n.squad&&x!==n).sort((x,_)=>Math.hypot(x.x-n.x,x.z-n.z)-Math.hypot(_.x-n.x,_.z-n.z))[0];m&&Math.hypot(m.x-n.x,m.z-n.z)>4&&(l={x:m.x,z:m.z})}if(f&&!d&&!i.use){const m=f[1],x=Math.hypot(m.x-n.x,m.z-n.z);u={x:m.x,z:m.z},(e.role==="entry"||e.role==="flank"||t.cfg.mode==="dm")&&x<25&&!n.resonator&&t.phase!=="planted"&&(l={x:m.x,z:m.z}),x<18&&e.lvl.nades>.5&&n.nades.includes("spreng")&&t.r()<.004&&!t.world.los(n.x,n.eye,n.z,m.x,1,m.z)&&this.startNade(e,"spreng",m)}e.nadePlan&&!e.nadeStage&&Math.hypot(n.x-e.nadePlan.from.x,n.z-e.nadePlan.from.z)<2.2&&n.nades.includes(e.nadePlan.kind)&&t.phase==="live"&&(this.startNade(e,e.nadePlan.kind,e.nadePlan.to),e.nadePlan=null),l&&!d&&this.steer(e,l,i),u||(u=this.pathLook(e)),u&&this.turnTo(e,Math.atan2(-(u.x-n.x),-(u.z-n.z)),-.02,i,4.2),i.use&&(p!==1||n.resonator)&&(i.fwd=0,i.right=0),n.input=i,this.after(e,i)}after(e,t){const n=this.g;if(e.jumpNext&&(t.jump=!0,e.jumpNext=!1),n.time-e.lastCall>6){const i=[...e.mem.entries()].filter(([,r])=>r.seen&&n.time-r.t<.5);if(i.length>=2){const r=i[0][1],a=n.world.zoneName(r.x,r.z),o=n.world.zoneName(r.x,r.z,!0);a&&(n.radio(e.p,`${i.length===2?"Zwei":i.length===3?"Drei":"Viele"} bei ${a}!`,`${i.length} at ${o}!`),e.lastCall=n.time)}}if(n.res.state==="dropped"&&n.time-e.lastCall>8&&n.side(e.p)===1&&n.r()<.01){const i=n.world.zoneName(n.res.x,n.res.z);n.radio(e.p,`Resonator liegt ${i?"bei "+i:"am Boden"}.`,`Resonator is down ${i?"at "+n.world.zoneName(n.res.x,n.res.z,!0):""}.`),e.lastCall=n.time}}pickSlot(e,t,n){const i=e.p;return e.nadeStage>0?4:i.primary&&(i.primary.ammo>0||i.primary.reserve>0)?t&&n&&i.primary.ammo===0&&i.secondary&&i.secondary.ammo>0?2:1:i.secondary&&(i.secondary.ammo>0||i.secondary.reserve>0)?2:3}perceive(e){var o;const t=this.g,n=e.p,i=t.time;let r=null,a=1e9;for(const c of t.players){if(!c.alive||!t.enemies(n,c))continue;const l=Math.hypot(c.x-n.x,c.z-n.z)<2.2;if(t.canSee(n,c,l?-1:.2)){const u=Math.hypot(c.x-n.x,c.z-n.z),d=e.lastSeen.get(c.id)??-9;e.lastSeen.set(c.id,i),e.mem.set(c.id,{x:c.x,z:c.z,t:i,seen:!0});const h=u-(c.id===e.target?6:0);h<a&&(a=h,r=c),i-d>1.2&&(c.id,e.target)}}if(r&&r.id!==e.target){const c=i-(((o=e.mem.get(r.id))==null?void 0:o.t)??-9)>0&&i-(e.lastSeen.get(r.id)??-9)<.2,l=e.lvl.react;e.target=r.id,e.reactEnd=i+l[0]+t.r()*(l[1]-l[0])*(c?1:.5),e.headShot=t.r()<.18+e.lvl.tactics*.12;const u=e.lvl.aimErr*Math.PI/180,d=Math.hypot(r.x-n.x,r.z-n.z);e.errY=(t.r()-.5)*2*u*(1.4+6/(d+2)),e.errP=(t.r()-.5)*u*(1.2+4/(d+2)),e.burst=0,e.pauseUntil=0}else!r&&e.target>=0&&i-(e.lastSeen.get(e.target)??-9)>1.5&&(e.target=-1);for(const c of t.sounds){if(i-c.t>.06||c.id===n.id)continue;const l=c.id>=0?t.byId(c.id):null;if(l&&!t.enemies(n,l)||c.id===-3&&t.side(n)===1)continue;const u=Math.hypot(c.x-n.x,c.z-n.z);if(u>c.r)continue;const d=1.5+u*.12,h=c.id>=0?c.id:-100-Math.floor(c.x),f=e.mem.get(h);(!f||!f.seen||i-f.t>.5)&&e.mem.set(h,{x:c.x+(t.r()-.5)*d,z:c.z+(t.r()-.5)*d,t:i,seen:!1}),u<c.r*.7&&i>e.lookUntil&&t.r()<.5&&(e.lookAt={x:c.x,z:c.z},e.lookUntil=i+1.2)}for(const[c,l]of e.mem)i-l.t>8&&e.mem.delete(c)}siteSafe(e){const t=this.g.time;return![...e.mem.values()].some(n=>n.seen&&t-n.t<1.5&&Math.hypot(n.x-e.p.x,n.z-e.p.z)<20)}combat(e,t,n){const i=this.g,r=e.p,a=i.time,o=r.gun(),c=o?Le[o.id]:null,l=t.x-r.x,u=t.z-r.z,d=Math.hypot(l,u),h=e.headShot?t.y+t.height-.14:t.y+t.height*.66,f=.05*(1-e.lvl.tactics*.2),p=t.x+t.vx*f,g=t.z+t.vz*f;e.errY*=Math.exp(-.015625*(.9+e.lvl.tactics*.5)),e.errP*=Math.exp(-.015625*(.9+e.lvl.tactics*.5));const m=Math.hypot(t.vx,t.vz)>2,x=e.lvl.aimErr*Math.PI/180*(m?.35:.12)*.05;e.errY+=(i.r()-.5)*x,e.errP+=(i.r()-.5)*x;let _=Math.atan2(-(p-r.x),-(g-r.z))+e.errY,y=Math.atan2(h-r.eye,Math.hypot(p-r.x,g-r.z))+e.errP;const M=.35+e.lvl.tactics*.18;y-=r.punchP*Math.PI/180*2*M,_+=r.punchY*Math.PI/180*2*M;const E=a<e.reactEnd;if(this.turnTo(e,_,y,n,E?e.lvl.aimSpeed*.35:e.lvl.aimSpeed),E||!c||!o)return;d>8&&c.kind!=="smg"&&c.kind!=="shotgun"?(n.fwd=0,n.right=0):c.kind==="shotgun"&&d>5&&(n.fwd=1),c.scope&&(n.alt=!0);const w=Qr(r.input.yaw,_),v=r.input.pitch-y,S=Math.max(.8*Math.PI/180,Math.atan2(.22,d))*(d<6?2.2:1);if(Math.abs(w)>S*2.4||Math.abs(v)>S*2.4||c.scope&&r.speed()>1.2)return;if(o.ammo===0){n.reload=!0;return}if(a<e.pauseUntil)return;const L=d>22?Math.max(2,e.lvl.burst-2):d>12?e.lvl.burst:30;c.auto?(n.fire=!0,e.burst++,e.burst>=L*2.2&&(e.burst=0,e.pauseUntil=a+.22+i.r()*.18)):(n.fire=!r.prevInput.fire,c.kind==="pistol"&&d>15&&a-r.lastFire<.32&&(n.fire=!1))}turnTo(e,t,n,i,r){const o=e.p,c=r,l=.62,u=Qr(t,o.input.yaw),d=n-o.input.pitch;e.aimVY+=(c*c*u-2*l*c*e.aimVY)*.015625,e.aimVP+=(c*c*d-2*l*c*e.aimVP)*.015625;const h=14;e.aimVY=Math.max(-h,Math.min(h,e.aimVY)),e.aimVP=Math.max(-h,Math.min(h,e.aimVP)),i.yaw=o.input.yaw+e.aimVY*.015625,i.pitch=Math.max(-1.3,Math.min(1.3,o.input.pitch+e.aimVP*.015625))}sweep(e,t){const n=e.p,i=this.g.time,r=Math.atan2(t.x-n.x,t.z-n.z),a=r+Math.sin(i*.6+n.id)*.35;return e.lookAt&&i<e.lookUntil?e.lookAt:{x:n.x+Math.sin(a)*10,z:n.z+Math.cos(a)*10}}laneGoal(e){const t=e.p;for(;e.laneI<e.lane.length&&Math.hypot(t.x-e.lane[e.laneI].x,t.z-e.lane[e.laneI].z)<2.5;)e.laneI++;return e.laneI<e.lane.length?e.lane[e.laneI]:null}dmRoam(e){const t=this.g,n=e.p,i=t.world.m.holds;if(!e.goal||Math.hypot(n.x-e.goal.x,n.z-e.goal.z)<2){const r=[{x:40.5,z:44.5},{x:6.5,z:60.5},{x:40.5,z:70.5},{x:20.5,z:37.5},{x:56.5,z:47.5},{x:69.5,z:60.5}],a=[...i.map(o=>({x:o.x,z:o.z})),...r];e.goal=a[Math.floor(t.r()*a.length)]}return e.goal}steer(e,t,n){const i=this.g,r=e.p,a=i.time,o=`${Math.floor(t.x)},${Math.floor(t.z)}`;for((o!==e.goalKey||a>e.repathAt||!e.path.length)&&(e.goalKey=o,e.repathAt=a+2.5,e.path=od(i.world,r.x,r.z,t.x,t.z)??[],e.pi=0,this.stats.repaths++);e.pi<e.path.length&&Math.hypot(e.path[e.pi].x-r.x,e.path[e.pi].z-r.z)<.55;)e.pi++;for(let d=Math.min(e.path.length-1,e.pi+4);d>e.pi;d--){const h=e.path[d];if(this.walkLine(r.x,r.z,h.x,h.z)){e.pi=d;break}}const c=e.path[e.pi]??(Math.hypot(t.x-r.x,t.z-r.z)>.3?t:null);if(!c)return;a-e.stuckT>2&&(Math.hypot(r.x-e.stuckRef.x,r.z-e.stuckRef.z)<.4&&!r.planting&&!r.defusing&&(e.repathAt=0,e.unstickUntil=a+.6,e.unstickDir=i.r()<.5?-1:1,e.jumpNext=!0,this.stats.stuck++),e.stuckT=a,e.stuckRef={x:r.x,z:r.z});const l=Math.atan2(-(c.x-r.x),-(c.z-r.z)),u=Qr(l,r.input.yaw);n.fwd=Math.cos(u),n.right=-Math.sin(u),a<e.unstickUntil&&(n.right=e.unstickDir,n.fwd=.3),this.plans.atk.startsWith("slow")&&i.side(r)===1&&i.world.site(r.x,r.z)===null&&a-i.roundStart<55&&e.lvl.tactics>=2&&(n.walk=!0)}walkLine(e,t,n,i){const r=this.g.world,a=Math.hypot(n-e,i-t),o=r.top(e,t);for(let c=.3;c<a;c+=.3){const l=e+(n-e)*c/a,u=t+(i-t)*c/a;for(const[d,h]of[[.35,0],[-.35,0],[0,.35],[0,-.35]]){const f=r.cell(l+d,u+h);if(Math.abs(f.top-o)>.5||f.mat==="rail"||f.top<-1)return!1}}return!0}pathLook(e){const t=e.p,n=this.g.time;if(e.lookAt&&n<e.lookUntil)return e.lookAt;if(n-e.pathLookT>.3){e.pathLookT=n,e.pathLookV=null;const i=this.g.world;for(let r=Math.min(e.path.length-1,e.pi+10);r>=e.pi;r-=2){const a=e.path[r];if(Math.hypot(a.x-t.x,a.z-t.z)>1.5&&i.los(t.x,t.eye,t.z,a.x,i.top(a.x,a.z)+1.5,a.z,!1)){e.pathLookV=a;break}}if(!e.pathLookV){const r=e.path[Math.min(e.path.length-1,e.pi+2)];e.pathLookV=r&&Math.hypot(r.x-t.x,r.z-t.z)>.8?r:null}}return e.pathLookV}startNade(e,t,n){const i=e.p,r=this.g,a=Math.hypot(n.x-i.x,n.z-i.z),o=r.world.top(n.x,n.z)-i.eye;for(const c of[.33,.62,1]){const l=4+13*c,u=l*l,d=9.81,h=u*u-d*(d*a*a+2*o*u);if(h<0)continue;const f=Math.atan((u-Math.sqrt(h))/(d*a));e.nadeAim={yaw:Math.atan2(-(n.x-i.x),-(n.z-i.z)),pitch:f-.08,power:c},e.nadeStage=1,e.nadeT=r.time,i.input.nade=t,e.lastCall=r.time-3;return}}doNade(e,t){const n=this.g,i=e.p,r=e.nadeAim;if(!r||n.time-e.nadeT>3)return e.nadeStage=0,!1;t.slot=4,t.nade=i.input.nade,t.fwd=0,t.right=0,this.turnTo(e,r.yaw,r.pitch,t,9);const a=Math.abs(Qr(i.input.yaw,r.yaw))<.03&&Math.abs(i.input.pitch-r.pitch)<.03;return i.slot!==4||n.time<i.drawEnd?!0:e.nadeStage===1&&a?(e.nadeStage=2,t.fire=r.power>.5,t.alt=r.power<.9,!0):(e.nadeStage===2&&(e.nadeStage=0,e.nadeAim=null),!0)}}const Qr=(s,e)=>{let t=s-e;for(;t>Math.PI;)t-=Math.PI*2;for(;t<-Math.PI;)t+=Math.PI*2;return t};function Ri(s,e=!1){const t=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,c=new Tt;c.morphTargetsRelative=o;let l=0;for(let u=0;u<s.length;++u){const d=s[u];let h=0,f=0;if(t!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in d.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(d.attributes[p]),h++}if(h!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in d.morphAttributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;if(d.morphAttributes[p].length!==s[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(d.morphAttributes[p]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of morph attributes."),null;if(e){let p;if(t)p=d.index.count;else if(d.attributes.position!==void 0)p=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,p,u),l+=p}}if(t){let u=0;const d=[];for(let h=0;h<s.length;++h){const f=s[h].index;for(let p=0;p<f.count;++p)d.push(f.getX(p)+u);u+=s[h].attributes.position.count}c.setIndex(d)}for(const u in r){const d=Fh(r[u]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;c.setAttribute(u,d)}for(const u in a){const d=a[u][0].length;if(d!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[u]=[];for(let h=0;h<d;++h){const f=[];for(let g=0;g<a[u].length;++g)f.push(a[u][g][h]);const p=Fh(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;c.morphAttributes[u].push(p)}}}return c}function Fh(s){let e,t,n,i=-1,r=0;for(let l=0;l<s.length;++l){const u=s[l];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;const d=u.isInterleavedBufferAttribute?pn:u.gpuType;if(i===-1&&(i=d),i!==d)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*t}const a=new e(r),o=new hn(a,t,n);let c=0;for(let l=0;l<s.length;++l){const u=s[l];if(u.isInterleavedBufferAttribute){const d=c/t;for(let h=0,f=u.count;h<f;h++)for(let p=0;p<t;p++){const g=u.getComponent(h,p);o.setComponent(h+d,p,g)}}else a.set(u.array,c);c+=u.count*t}return i!==void 0&&(o.gpuType=i),o}const a_=new Float64Array(1);new Int32Array(a_.buffer);let ha=1234;const o_=()=>(ha=ha*16807%2147483647,ha/2147483647);function l_(s){const e=new Float32Array(s*s);for(let t=0;t<e.length;t++)e[t]=o_();return e}function mn(s,e=4,t=5,n=7){ha=n*7919+13;const i=new Float32Array(s*s);let r=1,a=0;for(let o=0;o<t;o++){const c=e<<o,l=l_(c);for(let u=0;u<s;u++)for(let d=0;d<s;d++){const h=d/s*c,f=u/s*c,p=Math.floor(h),g=Math.floor(f),m=h-p,x=f-g,_=m*m*(3-2*m),y=x*x*(3-2*x),M=l[g%c*c+p%c],E=l[g%c*c+(p+1)%c],w=l[(g+1)%c*c+p%c],v=l[(g+1)%c*c+(p+1)%c];i[u*s+d]+=((M*(1-_)+E*_)*(1-y)+(w*(1-_)+v*_)*y)*r}a+=r,r*=.5}for(let o=0;o<i.length;o++)i[o]/=a;return i}const Vi=(s,e=s)=>{const t=document.createElement("canvas");return t.width=s,t.height=e,[t,t.getContext("2d")]};function en(s,e,t=1){const n=new Hi(s);return n.wrapS=n.wrapT=er,n.repeat.set(t,t),n.anisotropy=8,n.colorSpace=e?Ft:$n,n}function Cs(s,e,t){const[n,i]=Vi(e),r=i.createImageData(e,e);for(let a=0;a<e;a++)for(let o=0;o<e;o++){const c=s[a*e+(o-1+e)%e],l=s[a*e+(o+1)%e],u=s[(a-1+e)%e*e+o],d=s[(a+1)%e*e+o];let h=(c-l)*t,f=(u-d)*t,p=1;const g=Math.hypot(h,f,p);h/=g,f/=g,p/=g;const m=(a*e+o)*4;r.data[m]=(h*.5+.5)*255,r.data[m+1]=(f*.5+.5)*255,r.data[m+2]=(p*.5+.5)*255,r.data[m+3]=255}return i.putImageData(r,0,0),n}function Ps(s,e,t){const[n,i]=Vi(s),r=i.createImageData(s,s);for(let a=0;a<s;a++)for(let o=0;o<s;o++){const c=a*s+o,[l,u,d]=e(o,a,t[c]);r.data[c*4]=l,r.data[c*4+1]=u,r.data[c*4+2]=d,r.data[c*4+3]=255}return i.putImageData(r,0,0),n}function ur(s,e){return Ps(s,(t,n)=>{const i=Math.max(0,Math.min(255,e(t,n)*255));return[i,i,i]},new Float32Array(s*s))}const qt=new Map;function zh(s=[150,154,156]){const e="concrete"+s.join();if(qt.has(e))return qt.get(e);const t=256,n=mn(t,4,5,3),i=mn(t,32,2,9),r=mn(t,2,4,21),a=new Float32Array(t*t);for(let u=0;u<t;u++)for(let d=0;d<t;d++){const h=u*t+d,f=d%128<2||u%64<2?-.5:0,p=(d%64-32)**2+(u%64-32)**2<6?-.4:0;a[h]=n[h]*.4+i[h]*.5+f+p}const o=Ps(t,(u,d)=>{const h=d*t+u,f=r[Math.floor(d/4)*4*0+h]*(.6+.4*(d/t)),p=.78+n[h]*.3+i[h]*.12-f*.28-(a[h]<-.2?.18:0);return[s[0]*p,s[1]*p,s[2]*p]},n),c=ur(t,(u,d)=>.72+i[d*t+u]*.25-r[d*t+u]*.2),l={map:en(o,!0),normalMap:en(Cs(a,t,2.2),!1),roughnessMap:en(c,!1)};return qt.set(e,l),l}function c_(){if(qt.has("wet"))return qt.get("wet");const s=512,e=mn(s,4,5,5),t=mn(s,64,2,11),n=new Float32Array(s*s);for(let o=0;o<s;o++)for(let c=0;c<s;c++){const l=o*s+c,u=c%128<3||o%128<3?-.6:0;n[l]=t[l]*.6+e[l]*.3+u}const i=Ps(s,(o,c)=>{const l=c*s+o,u=n[l]<-.2,d=.42+e[l]*.25+t[l]*.1;return u?[44,52,46]:[88*d*1.4,96*d*1.4,102*d*1.4]},e),r=ur(s,(o,c)=>{const l=c*s+o;return .82-t[l]*.15}),a={map:en(i,!0),normalMap:en(Cs(n,s,1.1),!1),roughnessMap:en(r,!1)};return qt.set("wet",a),a}function _l(s=!1){const e="wood"+s;if(qt.has(e))return qt.get(e);const t=256,n=mn(t,2,5,17),i=mn(t,8,3,19),r=new Float32Array(t*t);for(let u=0;u<t;u++)for(let d=0;d<t;d++){const h=u*t+d,f=u%64<3?-.8:0;r[h]=Math.sin(d/t*40+n[h]*12)*.15+f+i[h]*.1}const a=s?[92,66,46]:[150,112,72],o=Ps(t,(u,d)=>{const h=d*t+u,f=.75+Math.sin(u/t*40+n[h]*12)*.12+i[h]*.15+Math.floor(d/64)%2*.06-(d%64<3?.5:0);return[a[0]*f,a[1]*f,a[2]*f]},i),c=ur(t,(u,d)=>.66+i[d*t+u]*.2),l={map:en(o,!0),normalMap:en(Cs(r,t,2),!1),roughnessMap:en(c,!1)};return qt.set(e,l),l}function h_(s){const e="cont"+s.join();if(qt.has(e))return qt.get(e);const t=256,n=mn(t,4,5,41),i=mn(t,16,3,43),r=new Float32Array(t*t);for(let l=0;l<t;l++)for(let u=0;u<t;u++)r[l*t+u]=Math.abs(Math.sin(u/t*Math.PI*16))*.6+i[l*t+u]*.08;const a=Ps(t,(l,u)=>{const d=u*t+l,h=n[d]*(.5+u/t*.7),f=h>.55,p=.8+r[d]*.25;return f?[120*p+30,62*p,34*p]:[s[0]*p,s[1]*p,s[2]*p]},i),o=ur(t,(l,u)=>n[u*t+l]>.55?.85:.45),c={map:en(a,!0),normalMap:en(Cs(r,t,3),!1),roughnessMap:en(o,!1)};return qt.set(e,c),c}function kh(){if(qt.has("grate"))return qt.get("grate");const s=128,e=new Float32Array(s*s);for(let r=0;r<s;r++)for(let a=0;a<s;a++)e[r*s+a]=a%16<3||r%32<4?1:0;const t=Ps(s,(r,a)=>e[a*s+r]?[156,160,162]:[58,64,68],e),n=ur(s,(r,a)=>e[a*s+r]?.4:.9),i={map:en(t,!0),normalMap:en(Cs(e,s,3),!1),roughnessMap:en(n,!1)};return qt.set("grate",i),i}function u_(){if(qt.has("water"))return qt.get("water").normalMap;const s=256,e=mn(s,8,4,61),t=Cs(e,s,5),n=en(t,!1);return qt.set("water",{map:n,normalMap:n,roughnessMap:n}),n}function d_(s){const[e,t]=Vi(512);t.clearRect(0,0,512,512),t.strokeStyle="rgba(242,194,48,0.85)",t.lineWidth=18,t.strokeRect(20,20,472,472),t.save(),t.beginPath(),t.rect(20,20,472,472),t.clip(),t.lineWidth=10;for(let i=-512;i<1024;i+=56)t.beginPath(),t.moveTo(i,20),t.lineTo(i+120,120),t.stroke();t.restore(),t.fillStyle="rgba(242,194,48,0.92)",t.font="bold 300px Arial, sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText(s,256,300);const n=new Hi(e);return n.colorSpace=Ft,n.anisotropy=8,n}function Oh(s,e="#123f45",t="#f2c230"){const[n,i]=Vi(512,128);i.fillStyle=e,i.fillRect(0,0,512,128),i.strokeStyle=t,i.lineWidth=6,i.strokeRect(8,8,496,112),i.fillStyle=t,i.font="bold 54px Arial, sans-serif",i.textAlign="center",i.textBaseline="middle",i.fillText(s,256,68);const r=new Hi(n);return r.colorSpace=Ft,r.anisotropy=8,r}function ua(s="rgba(255,255,255,1)",e="rgba(255,255,255,0)"){const[t,n]=Vi(128),i=n.createRadialGradient(64,64,0,64,64,64);i.addColorStop(0,s),i.addColorStop(1,e),n.fillStyle=i,n.fillRect(0,0,128,128);const r=new Hi(t);return r.colorSpace=Ft,r}function Bh(){const e=mn(128,4,4,71),[t,n]=Vi(128),i=n.createImageData(128,128);for(let a=0;a<128;a++)for(let o=0;o<128;o++){const c=Math.hypot(o-64,a-64)/64,l=Math.max(0,1-c)**1.4*(.55+e[a*128+o]*.6),u=(a*128+o)*4;i.data[u]=i.data[u+1]=i.data[u+2]=225,i.data[u+3]=Math.min(255,l*255)}n.putImageData(i,0,0);const r=new Hi(t);return r.colorSpace=Ft,r}function Gh(s){const[e,t]=Vi(64),n=t.createRadialGradient(32,32,0,32,32,30);s?(n.addColorStop(0,"rgba(20,20,22,1)"),n.addColorStop(.25,"rgba(160,160,165,0.9)"),n.addColorStop(.5,"rgba(60,60,64,0.5)"),n.addColorStop(1,"rgba(0,0,0,0)")):(n.addColorStop(0,"rgba(10,10,10,1)"),n.addColorStop(.2,"rgba(30,28,26,0.95)"),n.addColorStop(.55,"rgba(60,58,55,0.45)"),n.addColorStop(1,"rgba(0,0,0,0)")),t.fillStyle=n,t.fillRect(0,0,64,64);const i=new Hi(e);return i.colorSpace=Ft,i}const Vs=new k;function xn(s,e,t,n,i,r){const a=2*Math.PI*i/4,o=Math.max(r-2*i,0),c=Math.PI/4;Vs.copy(e),Vs[n]=0,Vs.normalize();const l=.5*a/(a+o),u=1-Vs.angleTo(s)/c;return Math.sign(Vs[t])===1?u*l:o/(a+o)+l+l*(1-u)}class Jl extends _i{constructor(e=1,t=1,n=1,i=2,r=.1){const a=i*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:i,radius:r},a===1)return;const o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;const c=new k,l=new k,u=new k(e,t,n).divideScalar(2).subScalar(r),d=this.attributes.position.array,h=this.attributes.normal.array,f=this.attributes.uv.array,p=d.length/6,g=new k,m=.5/a;for(let x=0,_=0;x<d.length;x+=3,_+=2)switch(c.fromArray(d,x),l.copy(c),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),d[x+0]=u.x*Math.sign(c.x)+l.x*r,d[x+1]=u.y*Math.sign(c.y)+l.y*r,d[x+2]=u.z*Math.sign(c.z)+l.z*r,h[x+0]=l.x,h[x+1]=l.y,h[x+2]=l.z,Math.floor(x/p)){case 0:g.set(1,0,0),f[_+0]=xn(g,l,"z","y",r,n),f[_+1]=1-xn(g,l,"y","z",r,t);break;case 1:g.set(-1,0,0),f[_+0]=1-xn(g,l,"z","y",r,n),f[_+1]=1-xn(g,l,"y","z",r,t);break;case 2:g.set(0,1,0),f[_+0]=1-xn(g,l,"x","z",r,e),f[_+1]=xn(g,l,"z","x",r,n);break;case 3:g.set(0,-1,0),f[_+0]=1-xn(g,l,"x","z",r,e),f[_+1]=1-xn(g,l,"z","x",r,n);break;case 4:g.set(0,0,1),f[_+0]=1-xn(g,l,"x","y",r,e),f[_+1]=1-xn(g,l,"y","x",r,t);break;case 5:g.set(0,0,-1),f[_+0]=xn(g,l,"x","y",r,e),f[_+1]=1-xn(g,l,"y","x",r,t);break}}static fromJSON(e){return new Jl(e.width,e.height,e.depth,e.segments,e.radius)}}const Hh={Einfach:"#9aa7ad",Solide:"#4fa3c7",Selten:"#7b6cf0",Edel:"#d34fd0",Legendär:"#f2c230"},Vh={Einfach:"Plain",Solide:"Solid",Selten:"Rare",Edel:"Noble",Legendär:"Legendary"},Ta=[{id:1,name:"Treibholz",en:"Driftwood",tier:"Einfach",xp:0},{id:2,name:"Signalflagge",en:"Signal flag",tier:"Einfach",xp:0},{id:3,name:"Seekarte",en:"Sea chart",tier:"Solide",xp:300},{id:4,name:"Rostblüte",en:"Rust bloom",tier:"Solide",xp:600},{id:5,name:"Sturmwarnung",en:"Storm warning",tier:"Solide",xp:900},{id:6,name:"Delfter Kachel",en:"Delft tile",tier:"Selten",xp:1400},{id:7,name:"Perlmutt",en:"Mother of pearl",tier:"Selten",xp:2e3},{id:8,name:"Ölfilm",en:"Oil slick",tier:"Edel",xp:2800},{id:9,name:"Bernstein",en:"Amber",tier:"Edel",xp:3600},{id:10,name:"Teer und Gold",en:"Tar and gold",tier:"Edel",xp:4600},{id:11,name:"Quallenlicht",en:"Jellyfish glow",tier:"Legendär",xp:6e3,animated:!0},{id:12,name:"Nordlicht",en:"Northern lights",tier:"Legendär",xp:8e3,animated:!0}],ud=[{id:0,name:"Austernmesser",en:"Oyster knife",xp:0},{id:1,name:"Austernmesser – Messing",en:"Oyster knife – brass",xp:1500},{id:2,name:"Austernmesser – Nordlicht",en:"Oyster knife – aurora",xp:5e3}],dd=[{id:0,name:"Arbeitshandschuh",en:"Work glove",xp:0},{id:1,name:"Lederhandschuh",en:"Leather glove",xp:1e3},{id:2,name:"Taucherhandschuh",en:"Diver glove",xp:3e3}],da=[];function fd(s){for(const e of da)e.kind===12&&e.mat.map&&(e.mat.map.offset.x=(s*.05+e.seed)%1,e.mat.emissiveIntensity=.7+Math.sin(s*1.3)*.25),e.kind===11&&(e.mat.emissiveIntensity=.6+Math.sin(s*2.4+e.seed*6)*.45)}const bo=new Map;function f_(s,e,t){const n=`${s}:${Math.round(e*10)}:${Math.round(t*8)}`;if(bo.has(n))return bo.get(n);const i=256,r=document.createElement("canvas");r.width=r.height=i;const a=r.getContext("2d"),o=mn(i,4,4,100+s*3+Math.round(t*8)),c=mn(i,8,3,200+Math.round(t*8)),l=a.createImageData(i,i);for(let d=0;d<i;d++)for(let h=0;h<i;h++){const f=d*i+h,p=h/i,g=d/i,m=o[f];let x=0,_=0,y=0;switch(s){case 1:{const E=Math.sin(p*60+m*14)*.5+.5;x=120+E*50,_=98+E*40,y=74+E*30;break}case 2:{const E=Math.floor((p+g)*6)%4;[x,_,y]=[[242,194,48],[26,64,140],[230,230,225],[190,40,34]][E];break}case 3:{const E=Math.abs(m*12%1-.5)<.05;[x,_,y]=E?[40,80,110]:[222,214,186],m<.42&&([x,_,y]=E?[20,60,90]:[150,196,210]);break}case 4:{[x,_,y]=m>.55?[168+m*60,72,34]:[60,66,70];break}case 5:{[x,_,y]=Math.floor(p*10+g*10)%2===0?[20,22,24]:[242,194,48];break}case 6:{const E=p*6%1-.5,w=g*6%1-.5,v=Math.hypot(E,w),S=Math.abs(Math.sin(Math.atan2(w,E)*4))*.3;[x,_,y]=v<.12+S*.3||Math.abs(E)>.47||Math.abs(w)>.47?[34,72,160]:[236,238,240];break}case 7:{const E=Math.sin(m*30+p*8)*.5+.5;x=210+E*40,_=205+Math.sin(m*20)*40,y=220+E*30;break}case 8:{const E=m*9+p*2;x=128+Math.sin(E)*120,_=128+Math.sin(E+2.1)*120,y=128+Math.sin(E+4.2)*120,x*=.55,_*=.55,y*=.6;break}case 9:{const E=m;x=230*(.6+E*.4),_=140*(.5+E*.5),y=30+E*20;break}case 10:{[x,_,y]=Math.abs(m*6%1-.5)<.06?[212,170,60]:[18,18,20];break}case 11:{const E=Math.max(0,Math.sin(m*18)-.6)*2.5;x=10+E*60,_=20+E*200,y=50+E*220;break}case 12:{const E=Math.sin(g*9+m*6);x=20+Math.max(0,E)*60,_=60+Math.max(0,E)*190,y=70+Math.max(0,-E)*150;break}}c[f]<e*.55&&(x=95+m*30,_=100+m*30,y=105+m*30);const M=f*4;l.data[M]=x,l.data[M+1]=_,l.data[M+2]=y,l.data[M+3]=255}a.putImageData(l,0,0);const u=new Hi(r);return u.colorSpace=Ft,u.wrapS=u.wrapT=er,u.offset.set(t,t*.7),bo.set(n,u),u}function p_(s,e=.37,t=.18){const n=Ta.find(c=>c.id===s),i=f_(s,t,e%1),r=s===10||s===7||s===8?.7:.3,a=s===9?.15:s===8||s===7?.22:.5,o=new qe({map:i,metalness:r,roughness:a});return s===9&&(o.transparent=!0,o.opacity=.92,o.emissive=new Ke(5908992),o.emissiveIntensity=.4),n!=null&&n.animated&&(o.emissive=new Ke(s===11?4245759:3211168),o.emissiveMap=i,o.emissiveIntensity=.8,da.push({mat:o,kind:s,seed:e%1}),da.length>60&&da.shift()),o}const pd="nullpegel.profile.v1";function gi(){try{const s=JSON.parse(localStorage.getItem(pd)??"{}");return{xp:s.xp??0,equipped:s.equipped??{},knife:s.knife??0,glove:s.glove??0,seeds:s.seeds??{}}}catch{return{xp:0,equipped:{},knife:0,glove:0,seeds:{}}}}function md(s){try{localStorage.setItem(pd,JSON.stringify(s))}catch{}}const Z={steel:new qe({color:2765368,metalness:.85,roughness:.38}),steelLight:new qe({color:7042428,metalness:.9,roughness:.3}),brass:new qe({color:13212218,metalness:1,roughness:.28}),rubber:new qe({color:1382169,metalness:0,roughness:.92}),petrol:new qe({color:1332572,metalness:.25,roughness:.55}),rust:new qe({color:9058850,metalness:.3,roughness:.62}),sand:new qe({color:11902578,metalness:.1,roughness:.8}),glass:new qe({color:1714736,metalness:.2,roughness:.05,transparent:!0,opacity:.55}),lens:new qe({color:4174016,metalness:.5,roughness:.05,emissive:667702,emissiveIntensity:.6}),wood:new qe({roughness:.48,metalness:0}),glow:new qe({color:16765803,emissive:16756782,emissiveIntensity:3})};let Wh=!1;function m_(){if(!Wh){const s=_l(!0);Z.wood.map=s.map,Z.wood.normalMap=s.normalMap,Z.wood.roughnessMap=s.roughnessMap,Z.wood.needsUpdate=!0,Wh=!0}return Z.wood}const Q=(s,e,t,n,i=.006)=>new Se(new Jl(s,e,t,2,Math.min(i,s/2.2,e/2.2,t/2.2)),n),Qe=(s,e,t,n=16,i=s)=>{const r=new Ut(i,s,e,n);return r.rotateX(Math.PI/2),new Se(r,t)},z=(s,e,t,n,i=0,r=0,a=0)=>(s.position.set(e,t,n),s.rotation.set(i,r,a),s),Ct=(s,e)=>(s.name=e,s);function Fa(s,e=0,t=1){const n=new yt;n.name=s;const i=e?p_(e,t):null,r=i??Z.petrol,a=i??Z.rust,o=m_(),c=(h,f=.05)=>n.add(z(Ct(new Ht,"muzzle"),0,f,h)),l=(h,f=.06)=>n.add(z(Ct(new Ht,"eject"),.03,f,h)),u=(h,f,p)=>{for(let g=0;g<6;g++)n.add(z(Q(h+.0012,.022,.0022,Z.rubber,5e-4),0,f-.017,p-.012-g*.0052));n.add(z(Q(h*.62,.018,.002,Z.steelLight,8e-4),0,f-.02,p)),n.add(z(Qe(.0035,.004,Z.brass,10),0,f-.021,p+.001));for(const g of[-1,1])n.add(z(Q(.0055,.008,.007,Z.rubber,.001),g*.0065,f+.003,p-.008)),n.add(z(new Se(new Gn(.0014,8,6),Z.glow),g*.0065,f+.004,p-.004)),n.add(z(Qe(.0028,.002,Z.steelLight,8),g*(h/2-5e-4),f-.045,-.02,0,Math.PI/2));n.add(z(Q(.006,.012,.007,Z.steelLight,.002),0,f-.003,p+.003,-.5)),n.add(z(new Se(new Mn(.0165,.0024,8,20),Z.steel),0,f-.071,-.028,0,Math.PI/2)),n.add(z(Q(.003,.016,.004,Z.steelLight,.001),0,f-.068,-.026,.3)),n.add(z(Q(.0245,.012,.02,Z.rubber,.005),0,f-.055,p+.002))},d=(h,f)=>{for(const p of[-1,1]){n.add(z(Q(.003,.034,.12,Z.steel,.001),p*h/2,.045,-.03));for(const[g,m]of[[.03,.06],[.03,-.07],[.066,.07]])n.add(z(Qe(.004,.003,Z.steelLight,10),p*(h/2+.001),g,m,0,Math.PI/2));n.add(z(Q(.003,.005,.018,Z.brass,.001),p*(h/2+.002),.035,.04,.5))}n.add(z(Q(.004,.02,.02,Z.rubber,.001),h/2+.0015,.068,-.03)),n.add(z(new Se(new Mn(.021,.003,8,20),Z.steel),0,-.004,.035,0,Math.PI/2)),n.add(z(Q(.004,.02,.005,Z.steelLight,.001),0,.002,.038,.3)),n.add(z(new Se(new Mn(.009,.0018,6,14),Z.steelLight),h/2,.02,f-.06,0,Math.PI/2));for(let p=0;p<4;p++)n.add(z(Q(.046,.003,.004,Z.rubber,.001),0,.055-p*.02,f+.012))};switch(s){case"moewe":{n.add(z(Ct(Q(.026,.031,.2,Z.steel,.005),"bolt"),0,.055,-.06)),n.add(z(Q(.0245,.022,.17,r,.005),0,.028,-.05)),n.add(z(Q(.025,.1,.038,Z.rubber,.008),0,-.03,.02,-.25)),n.add(z(Ct(Q(.024,.07,.03,Z.steel),"mag"),0,-.07,.025,-.25)),n.add(z(Q(.004,.008,.012,Z.brass,.001),0,.074,-.15)),n.add(z(Qe(.007,.02,Z.steelLight),0,.055,-.165)),n.add(z(Q(.006,.02,.03,Z.steel),0,.003,-.02)),u(.026,.0705,.04),c(-.17,.055),l(-.04,.07);break}case"krabbe":{n.add(z(Ct(Q(.029,.034,.17,Z.steel,.006),"bolt"),0,.055,-.05)),n.add(z(Q(.0285,.026,.16,a,.006),0,.026,-.045)),n.add(z(Q(.028,.1,.045,Z.rubber,.009),0,-.03,.02,-.2)),n.add(z(Ct(Q(.03,.12,.034,Z.steel),"mag"),0,-.095,.03,-.2)),n.add(z(Q(.031,.034,.04,Z.steelLight,.005),0,.055,-.155));for(let h=0;h<3;h++)n.add(z(Q(.024,.004,.006,Z.rubber,.001),0,.0715,-.145-h*.012));u(.029,.072,.035),c(-.18,.055),l(-.03,.07);break}case"anker":{n.add(z(Qe(.012,.2,Z.steel),0,.06,-.13)),n.add(z(Q(.022,.03,.2,Z.steel),0,.075,-.13)),n.add(z(Ct(Qe(.032,.05,Z.steelLight,7),"mag"),0,.05,-.01)),n.add(z(Q(.034,.05,.09,Z.steel),0,.045,.01)),n.add(z(Q(.034,.11,.045,o),0,-.03,.05,-.35)),n.add(z(Ct(Q(.008,.04,.012,Z.brass),"bolt"),0,.085,.045,.5)),n.add(z(Q(.02,.006,.006,Z.brass),0,.103,.05)),n.add(z(Q(.006,.014,.01,Z.brass),0,.095,-.22)),c(-.235,.06),l(0,.06);break}case"stint":{n.add(z(Q(.045,.06,.28,r),0,.05,-.05)),n.add(z(Ct(Q(.012,.014,.05,Z.steelLight),"bolt"),.028,.065,-.02));const h=Qe(.022,.16,Z.steel,12);z(h,0,.055,-.26),n.add(h);for(let f=0;f<5;f++)n.add(z(Q(.046,.01,.012,Z.rubber),0,.075,-.2-f*.025));n.add(z(Ct(Q(.03,.2,.04,Z.steel),"mag"),0,-.08,-.06,.08)),n.add(z(Q(.036,.1,.045,Z.rubber),0,-.03,.06,-.2)),n.add(z(Qe(.005,.22,Z.steelLight),.02,.05,.19)),n.add(z(Qe(.005,.22,Z.steelLight),-.02,.05,.19)),n.add(z(Q(.05,.07,.012,Z.rubber),0,.03,.3)),d(.045,.29),n.add(z(Q(.01,.025,.012,Z.steel),0,.09,-.15)),n.add(z(Q(.024,.02,.02,Z.steel),0,.09,.04)),c(-.35,.055),l(-.02);break}case"kescher":{n.add(z(Q(.05,.07,.26,Z.steel),0,.05,-.05)),n.add(z(Qe(.018,.55,Z.steel),0,.07,-.45)),n.add(z(Qe(.016,.45,Z.steelLight),0,.035,-.4)),n.add(z(Ct(Q(.06,.06,.16,o,.012),"bolt"),0,.035,-.33));for(let h=0;h<6;h++)n.add(z(Q(.062,.004,.004,Z.rubber),0,.066,-.27-h*.022));n.add(z(Q(.045,.075,.33,o,.012),0,.02,.25,.12)),n.add(z(Q(.048,.09,.02,Z.rubber),0,0,.42,.12)),n.add(z(Ct(Q(.02,.02,.04,Z.brass),"mag"),0,0,-.02)),n.add(z(Q(.008,.008,.008,Z.brass),0,.09,-.71)),c(-.73,.07),l(-.02,.07);break}case"lotse":{n.add(z(Q(.05,.07,.3,r),0,.05,-.05)),n.add(z(Q(.055,.06,.3,r),0,.055,-.33));for(let h=0;h<9;h++)n.add(z(Q(.03,.008,.016,Z.steel),0,.094,-.45+h*.05));n.add(z(Qe(.011,.18,Z.steel),0,.06,-.55)),n.add(z(Qe(.018,.05,Z.steelLight,8),0,.06,-.65)),n.add(z(Ct(Q(.03,.2,.055,Z.steel),"mag"),0,-.07,-.08,.05)),n.add(z(Q(.036,.1,.045,Z.rubber),0,-.03,.08,-.25)),n.add(z(Q(.04,.07,.2,r),0,.04,.24)),n.add(z(Q(.044,.1,.025,Z.rubber),0,.03,.35)),n.add(z(Q(.028,.012,.055,Z.steel,.003),0,.098,-.02));for(const h of[-1,1])n.add(z(Q(.0035,.034,.03,Z.steel,.001),h*.0165,.12,-.028));n.add(z(Q(.0365,.0035,.032,Z.steel,.001),0,.138,-.028)),n.add(z(Q(.03,.032,.0015,Z.glass,5e-4),0,.12,-.036)),n.add(z(Qe(.006,.008,Z.brass,12),.018,.1,-.005,0,Math.PI/2)),d(.05,.35);for(let h=0;h<6;h++)for(const f of[-1,1])n.add(z(Q(.003,.014,.026,Z.rubber,.001),f*.0275,.056,-.22-h*.042));n.add(z(Ct(Q(.01,.014,.04,Z.brass),"bolt"),.03,.07,.03)),c(-.68,.06),l(-.03);break}case"brecher":{n.add(z(Q(.048,.07,.32,Z.steel),0,.05,-.05)),n.add(z(Q(.055,.055,.22,o,.012),0,.04,-.32)),n.add(z(Qe(.012,.22,Z.steel),0,.075,-.5)),n.add(z(Q(.03,.03,.08,Z.steelLight),0,.075,-.64));for(let f=0;f<3;f++)n.add(z(Q(.034,.006,.012,Z.rubber),0,.075,-.62-f*.02));const h=Ct(new yt,"mag");for(let f=0;f<5;f++)h.add(z(Q(.03,.05,.05,f%2?Z.steel:a),0,-.04-f*.042,-.012*f*f*.6,.12*f));z(h,0,-.01,-.09),n.add(h),n.add(z(Q(.036,.1,.045,o),0,-.03,.08,-.3)),n.add(z(Q(.045,.08,.26,o,.012),0,.02,.27,.06)),d(.048,.39);for(let f=0;f<4;f++)for(const p of[-1,1])n.add(z(Q(.003,.012,.03,Z.rubber,.001),p*.0275,.045,-.25-f*.045));n.add(z(Ct(Q(.012,.02,.06,Z.steelLight),"bolt"),.03,.07,-.02)),n.add(z(Q(.008,.03,.01,Z.steel),0,.1,-.58)),n.add(z(Q(.02,.02,.03,Z.steel),0,.095,.05)),c(-.69,.075),l(-.03);break}case"dorn":{n.add(z(Q(.05,.08,.7,o,.014),0,.03,-.05)),n.add(z(Qe(.012,.42,Z.steel),0,.07,-.55)),n.add(z(Q(.046,.06,.28,o,.014),0,0,.42,.2)),n.add(z(Qe(.022,.26,Z.steel),0,.14,-.08)),n.add(z(Qe(.026,.04,Z.steel),0,.14,-.22)),n.add(z(Qe(.022,.003,Z.lens),0,.14,-.24)),n.add(z(Q(.01,.03,.02,Z.brass),0,.11,-.12)),n.add(z(Q(.01,.03,.02,Z.brass),0,.11,.02)),n.add(z(Ct(Q(.04,.012,.012,Z.steelLight),"bolt"),.04,.085,.08)),n.add(z(Ct(Q(.03,.07,.06,Z.steel),"mag"),0,-.04,-.02)),c(-.77,.07),l(0,.08);break}case"leuchtturm":{n.add(z(Q(.07,.1,.5,r),0,.04,-.02)),n.add(z(Qe(.02,.62,Z.steel),0,.07,-.6)),n.add(z(Q(.06,.05,.12,Z.steelLight),0,.07,-.95));for(let h=0;h<4;h++)n.add(z(Q(.064,.04,.008,Z.rubber),0,.07,-.91-h*.022));n.add(z(Qe(.032,.42,Z.steel),0,.17,-.05)),n.add(z(Qe(.042,.08,Z.steel),0,.17,-.3)),n.add(z(Qe(.04,.004,Z.lens),0,.17,-.342)),n.add(z(Qe(.036,.016,Z.brass),0,.17,-.14)),n.add(z(Qe(.036,.016,Z.brass),0,.17,.06)),n.add(z(Q(.06,.12,.36,r),0,0,.42)),n.add(z(Q(.064,.14,.03,Z.rubber),0,0,.61)),n.add(z(Q(.04,.12,.05,Z.rubber),0,-.04,.15,-.3)),n.add(z(Ct(Q(.05,.1,.09,Z.steel),"mag"),0,-.05,-.03)),n.add(z(Ct(Q(.05,.014,.014,Z.brass),"bolt"),.05,.1,.12)),n.add(z(Qe(.006,.22,Z.steel),.03,-.02,-.62,-.5)),n.add(z(Qe(.006,.22,Z.steel),-.03,-.02,-.62,-.5)),c(-1.02,.07),l(.02,.1);break}case"walross":{n.add(z(Q(.08,.1,.42,Z.steel),0,.05,-.02)),n.add(z(Qe(.02,.5,Z.steel),0,.07,-.47));for(let h=0;h<10;h++)n.add(z(Qe(.032,.012,Z.steelLight,10),0,.07,-.3-h*.032));n.add(z(Q(.04,.04,.09,Z.steelLight),0,.07,-.76)),n.add(z(Q(.02,.06,.2,Z.steel),0,.15,-.1)),n.add(z(Q(.02,.02,.06,Z.rubber),0,.18,-.1)),n.add(z(Ct(Q(.1,.16,.14,a,.01),"mag"),-.02,-.08,-.06)),n.add(z(Q(.04,.11,.05,Z.rubber),0,-.04,.1,-.3)),n.add(z(Q(.06,.1,.24,a),0,.03,.32)),n.add(z(Ct(Q(.012,.024,.06,Z.brass),"bolt"),.045,.07,-.02)),n.add(z(Qe(.006,.26,Z.steel),.03,-.05,-.58,-.6)),n.add(z(Qe(.006,.26,Z.steel),-.03,-.05,-.58,-.6)),c(-.81,.07),l(-.04,.05);break}case"messer":{const h=new ql;h.moveTo(0,-.018),h.lineTo(.12,-.012),h.quadraticCurveTo(.16,0,.13,.016),h.lineTo(0,.02),h.lineTo(0,-.018);const f=new La(h,{depth:.004,bevelEnabled:!0,bevelSize:.002,bevelThickness:.0015,bevelSegments:1});f.rotateY(Math.PI/2),f.translate(-.002,0,0),n.add(z(new Se(f,i??Z.steelLight),0,0,-.03)),n.add(z(Q(.03,.05,.012,Z.brass),0,0,-.025)),n.add(z(Q(.026,.034,.11,o,.01),0,0,.035)),n.add(z(Q(.028,.036,.012,Z.brass),0,0,.095)),c(-.16,0);break}}return n.traverse(h=>{h.isMesh&&(h.castShadow=!0)}),n}function Aa(s){const e={nebel:14212576,blitz:15909424,spreng:12728874,brand:14710816,koeder:3112912}[s],t=new qe({color:e,roughness:.5,metalness:.15}),n=new yt,i=[new re(0,-.05),new re(.035,-.045),new re(.042,-.01),new re(.03,.03),new re(.012,.05),new re(0,.052)];return n.add(new Se(new hr(i,14),t)),n.add(z(Qe(.043,.008,Z.rubber,14),0,-.012,0,Math.PI/2)),n.add(z(Q(.008,.03,.008,Z.steelLight),0,.065,0)),n.add(z(new Se(new Mn(.012,.003,6,12),Z.brass),0,.085,0)),n.traverse(r=>{r.isMesh&&(r.castShadow=!0)}),n}function fa(){const s=new yt;s.add(z(Q(.32,.05,.2,Z.brass,.015),0,.025,0)),s.add(z(Q(.32,.04,.2,Z.brass,.015),0,.3,0));for(const[t,n]of[[-.14,-.08],[.14,-.08],[-.14,.08],[.14,.08]])s.add(z(new Se(new Ut(.012,.012,.26,8),Z.brass),t,.165,n));s.add(z(new Se(new Ut(.06,.06,.24,18,1,!0),Z.glass),0,.165,0));const e=Ct(new Se(new Gn(.035,16,12),new qe({color:10479871,emissive:4180223,emissiveIntensity:2.5})),"core");z(e,0,.165,0),s.add(e);for(let t=0;t<3;t++)s.add(z(new Se(new Mn(.068,.006,6,20),Z.brass),0,.09+t*.075,0,Math.PI/2));return s.add(z(Q(.06,.03,.03,Z.rubber),.12,.33,0)),s.add(z(new Se(new Gn(.01,8,6),new qe({color:16728096,emissive:16719888,emissiveIntensity:3})),.12,.35,0)),s.traverse(t=>{t.isMesh&&(t.castShadow=!0)}),s}function za(s,e=!1){const t=new Map,n=[],i=(r,a)=>{for(const o of r.children){o.updateMatrix();const c=a.clone().multiply(o.matrix),l=o;if(l.isMesh&&!l.name){const u=l.geometry.index?l.geometry.toNonIndexed():l.geometry.clone();for(const h of Object.keys(u.attributes))h!=="position"&&h!=="normal"&&h!=="uv"&&u.deleteAttribute(h);u.applyMatrix4(c);const d=t.get(l.material)??[];d.push(u),t.set(l.material,d),n.push(l)}e&&o.children.length&&i(o,c)}};i(s,new _t);for(const r of n)r.removeFromParent();for(const[r,a]of t){const o=new Se(Ri(a),r);o.castShadow=o.receiveShadow=!0,s.add(o)}return s}const g_=["hips","torso","head","armL0","armL1","armR0","armR1","legL0","legL1","legR0","legR1","hand"],Xh=new Map;function Ml(s,e=0){const t=`${s}${e}`;let n=Xh.get(t);n||(n=x_(s,e),Xh.set(t,n));const i=n.root.clone(!0),r=Object.fromEntries(g_.map(a=>[a,i.getObjectByName(a)]));return{root:i,hips:r.hips,torso:r.torso,head:r.head,armL:[r.armL0,r.armL1],armR:[r.armR0,r.armR1],legL:[r.legL0,r.legL1],legR:[r.legR0,r.legR1],hand:r.hand,mats:n.mats}}function x_(s,e){const t=s===0,n=(S,L,C=0)=>new qe({color:S,roughness:L,metalness:C}),i=n(t?e?1731187:1134680:e?10240809:11553324,t?.38:.85,.05),r=n(t?15909424:15260080,.5);r.emissive.setHex(t?3811840:2234896),r.emissiveIntensity=.6;const a=n(t?2241082:7693902,.82),o=n(t?1581350:4865840,.78),c=n(t?2371896:6115392,.85),l=n(e?9067068:13210740,.62),u=n(1513755,.7),d=n(2369579,.8),h=n(t?1000267:5909018,.32,.25),f=(S,L=0,C=0,D=0)=>{const O=new yt;return O.name=S,O.position.set(L,C,D),O},p=(S,L,C,D,O,I=1,U=1,P=18)=>{const B=new Ut(L,S,D-C,P,1);return B.scale(I,1,U),z(new Se(B,O),0,(C+D)/2,0)},g=(S,L,C,D,O,I=1,U=1,P=1)=>{const B=new Gn(S,18,14);return B.scale(I,U,P),z(new Se(B,L),C,D,O)},m=(S,L,C=1,D=1,O=24)=>{const I=new hr(new Xl(S.map(([U,P])=>new re(U,P))).getPoints(S.length*4),O);return I.scale(C,1,D),new Se(I,L)},x=new yt,_=f("hips",0,.95),y=f("torso",0,.06),M=f("head",0,.58);x.add(_),_.add(y),y.add(M),_.add(m([[.02,-.14],[.13,-.11],[.165,0],[.155,.09]],a,1.08,.78)),_.add(p(.165,.165,.045,.095,u,1.08,.8)),_.add(z(Q(.06,.045,.02,Z.brass,.008),0,.07,-.135)),_.add(z(Q(.05,.15,.09,u,.015),.195,-.06,0)),_.add(z(Q(.07,.09,.05,c,.015),-.17,.03,-.06)),_.add(z(Q(.1,.09,.05,c,.015),.05,.03,.15)),y.add(m([[.15,0],[.152,.08],[.175,.22],[.198,.36],[.185,.45],[.12,.515],[.062,.54]],i,1.06,.74)),y.add(p(.07,.058,.5,.6,t?i:r,1,1));for(const S of[-1,1])y.add(g(.082,i,S*.205,.445,0,1,.95,.95));y.add(z(Q(.3,.33,.06,o,.025),0,.29,-.135)),y.add(z(Q(.3,.36,.05,o,.025),0,.29,.135));for(const S of[-1,1])y.add(z(Q(.055,.03,.26,o,.012),S*.105,.475,0)),y.add(z(Q(.03,.12,.24,o,.012),S*.185,.2,0));for(let S=-1;S<=1;S++)y.add(z(Q(.08,.12,.045,c,.012),S*.092,.19,-.18));if(y.add(z(Q(.1,.05,.03,c,.01),-.07,.36,-.172)),y.add(z(Q(.045,.1,.035,u,.01),.1,.38,-.172)),y.add(z(Qe(.005,.12,u,6),.115,.48,-.17,Math.PI/2)),t){for(const S of[.13,.415])y.add(p(S>.3?.202:.17,S>.3?.2:.176,S-.018,S+.018,r,1.06,.76));y.add(z(Q(.17,.045,.012,r,.004),0,.41,.163)),y.add(z(Q(.26,.24,.09,h,.04),0,.24,.2)),y.add(z(Qe(.012,.1,Z.steelLight,8),.09,.42,.2,Math.PI/2))}else{for(const S of[-1,1]){const L=new Se(new sr(.062,.28,6,14),S>0?h:Z.steelLight);y.add(z(L,S*.072,.28,.215)),y.add(z(Qe(.02,.05,Z.brass,10),S*.072,.5,.215,Math.PI/2))}for(const S of[.2,.36])y.add(z(Q(.29,.025,.14,u,.01),0,S,.2));y.add(z(new Se(new Mn(.085,.035,10,20),r),0,.545,-.005,Math.PI/2-.15))}M.add(g(.1,l,0,.125,-.005,.86,1.14,1)),M.add(g(.06,l,0,.055,-.035,.95,.75,.95)),M.add(z(Q(.022,.036,.03,l,.01),0,.115,-.105));for(const S of[-1,1])M.add(g(.022,l,S*.09,.115,.005,.5,1.2,.8));if(t){M.add(m([[.128,.115],[.13,.15],[.122,.2],[.09,.248],[.045,.268],[.001,.272]],h,.95,1.1)),M.add(p(.146,.13,.112,.126,h,.96,1.16)),M.add(p(.131,.131,.132,.15,r,.955,1.105));const S=new Se(new Ut(.118,.112,.07,20,1,!0,Math.PI*.62,Math.PI*.76),new qe({color:1320235,roughness:.06,metalness:.75,side:Pn}));M.add(z(S,0,.115,0)),M.add(z(Q(.04,.03,.03,u,.008),0,.2,-.13)),M.add(z(Qe(.012,.01,Z.lens,12),0,.2,-.148));for(const L of[-1,1])M.add(z(Q(.008,.11,.014,u,.003),L*.09,.065,-.015,.25))}else{M.add(g(.13,i,0,.14,.028,.93,1.12,.95)),M.add(z(new Se(new Mn(.095,.024,10,24),i),0,.13,-.062,.08)),M.add(z(Q(.15,.052,.035,u,.018),0,.142,-.098));for(const S of[-1,1])M.add(z(Qe(.024,.014,Z.lens,16),S*.036,.142,-.118)),M.add(z(Qe(.025,.04,o,14),S*.05,.05,-.115,0,S*-.5)),M.add(z(Qe(.02,.006,Z.steelLight,14),S*.06,.05,-.136,0,S*-.5));M.add(g(.052,o,0,.066,-.085,1,.9,.9))}const E=(S,L)=>{const C=f(L+"0",S*.235,.46),D=f(L+"1",0,-.28);y.add(C),C.add(D),C.add(p(.05,.066,-.29,.01,i)),C.add(g(.052,i,0,-.285,0)),C.add(z(Q(.075,.09,.045,o,.02),0,-.285,.035)),C.add(z(Q(.02,.075,.075,r,.008),S*.055,-.1,0)),D.add(p(.036,.05,-.235,0,i)),D.add(p(.043,.043,-.245,-.205,t?r:c)),D.add(z(Q(.05,.085,.075,d,.02),0,-.285,0));for(let O=0;O<4;O++)D.add(z(Q(.017,.06,.017,d,.007),-S*.008,-.34,-.028+O*.0185,0,0,-S*.35));return D.add(z(Q(.018,.055,.02,d,.008),-S*.02,-.3,-.045,-.5)),D};E(-1,"armL");const w=f("hand",0,-.31,-.02);E(1,"armR").add(w);for(const[S,L]of[[1,"legR"],[-1,"legL"]]){const C=f(L+"0",S*.098,-.05),D=f(L+"1",0,-.43);_.add(C),C.add(D),C.add(p(.062,.088,-.43,.02,a,1,1.02)),C.add(g(.063,a,0,-.43,0)),C.add(z(Q(.035,.13,.1,c,.014),S*.085,-.2,0)),C.add(p(.083,.083,-.17,-.145,u)),D.add(z(Q(.1,.12,.04,o,.02),0,-.01,-.058)),D.add(p(.045,.064,-.38,0,a,1,1.05)),D.add(p(.056,.056,-.4,-.27,u,1,1.08)),D.add(z(Q(.098,.075,.25,u,.03),0,-.435,-.05)),D.add(z(Q(.104,.024,.262,d,.01),0,-.468,-.05)),t&&D.add(p(.058,.057,-.26,-.235,r,1,1.05))}const v=[];return x.traverse(S=>{S.isGroup&&v.push(S)}),v.forEach(S=>za(S)),{root:x,mats:[i,r,a]}}function qh(s,e=0){const t=new qe({color:s===0?1002066:11028010,roughness:s===0?.4:.85}),n=new qe({color:[1776927,13208110,2969404][e]??1776927,roughness:e===1?.7:.55,metalness:e===2?.2:0}),i=new qe({color:s===0?15909424:15260080,roughness:.5}),r=new qe({color:2830645,roughness:.6}),a=o=>{const c=new yt,l=new yt,u=new hr([[.03,0],[.0335,.03],[.0325,.07],[.036,.1],[.0355,.15],[.041,.19],[.042,.26],[.047,.4]].map(([h,f])=>new re(h,f)),20);u.rotateX(Math.PI/2),c.add(z(new Se(u,t),0,0,.03)),c.add(z(Qe(.0355,.03,i,20),0,0,.055)),c.add(z(Qe(.031,.045,n,18),0,0,.02)),c.add(z(Q(.04,.012,.03,r,.004),0,.03,.02)),c.add(l),l.add(z(Q(.066,.036,.084,n,.016),0,0,-.03)),l.add(z(Q(.05,.01,.04,r,.004),0,.019,-.035));for(let h=0;h<4;h++){const f=(h-1.5)*.0165,p=[.03,.034,.032,.026][h];for(const[g,m,x]of[[.002,-.082,-.35],[-.018,-.106,-1.2]]){const _=new sr(.0078,p-.008,5,10);_.rotateX(Math.PI/2),l.add(z(new Se(_,n),f,g,m,x))}l.add(z(Q(.012,.007,.014,r,.003),f,.012,-.07))}const d=new sr(.0095,.036,5,10);return d.rotateX(Math.PI/2),l.add(z(new Se(d,n),o*-.036,.004,-.045,-.1,o*.45)),za(c,!0),c.traverse(h=>{h.castShadow=!1}),c};return{left:a(-1),right:a(1)}}function v_(s){const e=new qe({color:s,roughness:.55,metalness:.4}),t=new yt;t.add(z(new Se(new Ut(.38,.38,1.05,20),e),0,.525,0));for(const n of[.25,.8])t.add(z(new Se(new Mn(.385,.018,6,24),e),0,n,0,Math.PI/2));return t.add(z(new Se(new Ut(.05,.05,.03,10),Z.steelLight),.2,1.06,0)),t.traverse(n=>{n.isMesh&&(n.castShadow=!0,n.receiveShadow=!0)}),t}function __(){const s=new yt,e=new qe({color:2304043,roughness:.6,metalness:.6});return s.add(z(new Se(new Ut(.16,.2,.55,14),e),0,.275,0)),s.add(z(new Se(new Ut(.24,.18,.1,14),e),0,.58,0)),s.traverse(t=>{t.castShadow=!0}),s}function M_(){const s=new yt;s.add(z(Q(.08,.5,.08,Z.steel),0,0,0)),s.add(z(Q(.06,.06,.5,Z.steel),0,.22,-.25));const e=new Se(new Na(.22,.18,16,1,!0),new qe({color:1002066,side:Pn,roughness:.5,metalness:.4}));return z(e,0,.12,-.5),s.add(e),s.add(z(new Se(new Gn(.07,12,8),Z.glow),0,.06,-.5)),s}function y_(){const s=new yt,e=new qe({color:1928051,roughness:.45,metalness:.5});s.add(z(Q(1.9,.3,1.9,Z.steel,.04),0,.15,0)),s.add(z(new Se(new Ut(.7,.8,1.5,24),e),0,1,0)),s.add(z(new Se(new Mn(.72,.06,8,28),Z.brass),0,1.6,0,Math.PI/2)),s.add(z(new Se(new Ut(.3,.3,.5,16),Z.steel),0,1.95,0));const t=new Se(new Mn(.42,.04,8,24),Z.brass);return t.name="wheel",z(t,.85,1.2,0,0,Math.PI/2),s.add(t),s.add(z(Qe(.18,1.2,e),-.9,.7,0,0,Math.PI/2)),s.traverse(n=>{n.isMesh&&(n.castShadow=!0,n.receiveShadow=!0)}),s}function S_(){const s=new yt,e=new qe({color:9057314,roughness:.6}),t=new qe({color:14998984,roughness:.7}),n=new ql;n.moveTo(-1.2,0),n.lineTo(1.2,0),n.lineTo(1.5,.7),n.lineTo(-1.5,.7),n.lineTo(-1.2,0);const i=new La(n,{depth:5.5,bevelEnabled:!0,bevelSize:.15,bevelThickness:.3,bevelSegments:2});return i.translate(0,0,-2.75),s.add(new Se(i,e)),s.add(z(Q(1.8,1.1,1.6,t,.08),0,1.25,.6)),s.add(z(Q(1.6,.35,1.4,Z.glass,.05),0,1.55,.6)),s.add(z(Qe(.05,2.2,Z.steel),0,2.2,-.6,Math.PI/2)),s.traverse(r=>{r.isMesh&&(r.castShadow=!0,r.receiveShadow=!0)}),s}function b_(){const s=new yt,e=new qe({color:14262814,roughness:.5,metalness:.4});for(let n=0;n<8;n++){for(const[i,r]of[[-1,-1],[1,-1],[-1,1],[1,1]])s.add(z(Q(.16,2.1,.16,e,.02),i,1.05+n*2,r));s.add(z(Q(2.1,.1,.1,e),0,n*2+2,-1)),s.add(z(Q(2.1,.1,.1,e),0,n*2+2,1)),s.add(z(Q(.1,.1,2.1,e),-1,n*2+2,0)),s.add(z(Q(.1,.1,2.1,e),1,n*2+2,0)),s.add(z(Q(.08,2.8,.08,e),0,n*2+1,-1,0,0,.75))}s.add(z(Q(2.6,2,2.6,new qe({color:2371642,roughness:.5,metalness:.5}),.1),0,17,0));const t=new yt;return t.name="jib",t.position.set(0,18.2,0),s.add(t),t.add(z(Q(.9,.9,22,e,.05),0,0,-8)),t.add(z(Q(1.4,1.6,4,Z.steel,.05),0,-.2,4.5)),t.add(z(new Se(new Ut(.03,.03,9,6),Z.steel),0,-4.5,-15)),t.add(z(Q(.8,.5,.5,e),0,-9,-15)),s.traverse(n=>{n.isMesh&&(n.castShadow=!0)}),s}function w_(){const s=new yt,e=new qe({color:11022378,roughness:.6}),t=new qe({color:15262938,roughness:.6});for(let i=0;i<6;i++)s.add(z(new Se(new Ut(2.4-i*.22,2.6-i*.22,3.4,24),i%2?t:e),0,1.7+i*3.4,0));s.add(z(new Se(new Ut(1.4,1.4,2.2,16),Z.glass),0,21.4,0));const n=Ct(new Se(new Gn(.8,14,10),Z.glow),"beacon");return z(n,0,21.4,0),s.add(n),s.add(z(new Se(new Na(1.7,1.6,16),e),0,23.3,0)),s}function E_(){const s=new yt,e=new qe({color:14672870,roughness:.5});s.add(z(new Se(new Ut(.9,1.6,60,14),e),0,30,0)),s.add(z(Q(2,2,5,e,.4),0,60,.5));const t=Ct(new yt,"rotor");t.position.set(0,60,-2.2),s.add(t);for(let n=0;n<3;n++){const i=z(Q(1.2,26,.3,e,.15),0,13,0),r=new yt;r.rotation.z=n*Math.PI*2/3,r.add(i),t.add(r)}return s}function vn(s,e,t,n,i,r,a,o=63){const c=[],l=[],u=[],d=(f,p,g,m,x,_,y,M,E)=>{for(const[w,v]of[[f,_],[p,y],[g,M],[f,_],[g,M],[m,E]])c.push(...w),l.push(...x),u.push(v[0]/a,v[1]/a)};o&1&&d([s,i,r],[n,i,r],[n,i,t],[s,i,t],[0,1,0],[s,r],[n,r],[n,t],[s,t]),o&2&&d([n,e,r],[n,e,t],[n,i,t],[n,i,r],[1,0,0],[r,e],[t,e],[t,i],[r,i]),o&4&&d([s,e,t],[s,e,r],[s,i,r],[s,i,t],[-1,0,0],[t,e],[r,e],[r,i],[t,i]),o&8&&d([s,e,r],[n,e,r],[n,i,r],[s,i,r],[0,0,1],[s,e],[n,e],[n,i],[s,i]),o&16&&d([n,e,t],[s,e,t],[s,i,t],[n,i,t],[0,0,-1],[n,e],[s,e],[s,i],[n,i]);const h=new Tt;return h.setAttribute("position",new rt(c,3)),h.setAttribute("normal",new rt(l,3)),h.setAttribute("uv",new rt(u,2)),h}function ls(s,e){const t=s.w,n=s.d,i=new Uint8Array(t*n),r=[];for(let a=0;a<n;a++)for(let o=0;o<t;o++){const c=a*t+o,l=s.m.cells[c];if(i[c]||!e(l.ch))continue;let u=o+1;for(;u<t&&!i[a*t+u]&&s.m.cells[a*t+u].ch===l.ch;)u++;let d=a+1;e:for(;d<n;){for(let h=o;h<u;h++)if(i[d*t+h]||s.m.cells[d*t+h].ch!==l.ch)break e;d++}for(let h=a;h<d;h++)for(let f=o;f<u;f++)i[h*t+f]=1;r.push({x0:o,z0:a,x1:u,z1:d,ch:l.ch,top:l.top})}return r}const ui=(s,e={})=>new qe({map:s.map,normalMap:s.normalMap,roughnessMap:s.roughnessMap,roughness:1,metalness:0,...e});class T_{constructor(e,t,n){R(this,"group",new yt);R(this,"water",[]);R(this,"floodMeshes",[]);R(this,"animated",[]);R(this,"lamps",[]);R(this,"sun");R(this,"hemi");R(this,"boatObj",null);R(this,"waterNorm");R(this,"minimap");this.w=e;const i=this.group;t.add(i);const r=(P,B,G,q=-.4,X,ie=!0)=>{const ue=ls(e,he=>he===P).map(he=>vn(he.x0,q,he.z0,he.x1,X??he.top,he.z1,B));if(!ue.length)return;const W=new Se(Ri(ue),G);W.castShadow=ie,W.receiveShadow=!0,i.add(W)},a=Kv(e),o=(P,B)=>t_(P,B,a,e),c=o(ui(zh([150,154,152])),"wall"),l=ui(zh([104,112,116])),u=o(ui(c_()),"ground");r("#",4,c,-.4,void 0,!0);for(const P of[".","A","B","L","g"])r(P,6,u,-.4,0,!1);r("~",4,l,-1.2,void 0,!1),r("b",4,l,-2.2,void 0,!1),r("c",2,o(ui(_l(!1)),"prop")),r("W",2.5,o(ui(_l(!0)),"prop")),r("h",2,ui(kh(),{metalness:.35})),r("s",2,ui(kh(),{metalness:.35}));const d=ls(e,P=>P==="C");[[150,52,36],[20,92,100],[196,160,70]].forEach((P,B)=>{const G=d.filter((q,X)=>X%3===B).map(q=>vn(q.x0+.04,0,q.z0+.04,q.x1-.04,q.top,q.z1-.04,2.6));if(G.length){const q=new Se(Ri(G),o(ui(h_(P),{metalness:.4}),"prop"));q.castShadow=q.receiveShadow=!0,i.add(q)}});const f=ls(e,P=>P==="#").map(P=>vn(P.x0-.06,P.top,P.z0-.06,P.x1+.06,P.top+.18,P.z1+.06,2,31)),p=new Se(Ri(f),new qe({color:3950156,roughness:.6}));p.castShadow=!0,i.add(p),this.dressWalls(c);for(const P of ls(e,B=>B==="o"))for(let B=P.z0;B<P.z1;B++)for(let G=P.x0;G<P.x1;G++){const q=v_([2055526,9057314,13214010][(G+B)%3]);q.position.set(G+.5,0,B+.5),i.add(za(q))}for(const P of ls(e,B=>B==="P")){const B=y_();B.position.set((P.x0+P.x1)/2,0,(P.z0+P.z1)/2),i.add(B);const G=B.getObjectByName("wheel");G&&this.animated.push(G)}const g=new qe({color:14262814,roughness:.5,metalness:.5}),m=[];for(const P of ls(e,B=>B==="w")){const B=P.x1-P.x0>P.z1-P.z0,G=(P.x0+P.x1)/2,q=(P.z0+P.z1)/2,X=B?P.x1-P.x0:P.z1-P.z0;for(const W of[.55,1.05])m.push(B?vn(P.x0,W,q-.03,P.x1,W+.06,q+.03,1):vn(G-.03,W,P.z0,G+.03,W+.06,P.z1,1));for(let W=0;W<=X;W+=2){const he=B?P.x0+W:G,K=B?q:P.z0+W;m.push(vn(he-.04,0,K-.04,he+.04,1.1,K+.04,1))}const ie=vn(P.x0,-1.2,P.z0,P.x1,0,P.z1,3),ue=new Se(ie,u);ue.receiveShadow=!0,i.add(ue)}if(m.length){const P=new Se(Ri(m),g);P.castShadow=!0,i.add(P)}for(const P of e.m.ladders){const B=[];for(const q of[.15,.85])B.push(vn(P.x+q-.03,0,P.z+.02,P.x+q+.03,P.top+.9,P.z+.08,1));for(let q=.3;q<P.top+.8;q+=.3)B.push(vn(P.x+.15,q,P.z+.03,P.x+.85,q+.04,P.z+.07,1));const G=new Se(Ri(B),new qe({color:14262814,metalness:.6,roughness:.4}));G.castShadow=!0,i.add(G)}this.waterNorm=u_(),this.waterNorm.repeat.set(6,6);const x=new qe({color:1849924,roughness:.06,metalness:.1,normalMap:this.waterNorm,normalScale:new re(.45,.45),transparent:!0,opacity:.88,envMapIntensity:1.6}),_=new Se(new kn(16,44),x);_.rotation.x=-Math.PI/2,_.position.set(19,-.75,62),_.receiveShadow=!0,i.add(_),this.water.push(_);for(const P of e.m.flood){const B=new Se(new kn(P.x1-P.x0,P.z1-P.z0),x.clone());B.rotation.x=-Math.PI/2,B.position.set((P.x0+P.x1)/2,-9,(P.z0+P.z1)/2),B.visible=!1,i.add(B),this.floodMeshes.push(B)}const y=Oh("PEGEL ▲","#f2c230","#14333a");for(const[P,B]of[[66.02,60],[71.98,74]]){const G=new Se(new kn(1.6,.4),new qe({map:y}));G.position.set(P,.9,B),G.rotation.y=P<70?Math.PI/2:-Math.PI/2,i.add(G)}for(const P of e.m.sites){const B=new Se(new kn(P.rect.x1-P.rect.x0,P.rect.z1-P.rect.z0),new qe({map:d_(P.id),transparent:!0,roughness:.6,polygonOffset:!0,polygonOffsetFactor:-2}));B.rotation.x=-Math.PI/2,B.position.set((P.rect.x0+P.rect.x1)/2,.01,(P.rect.z0+P.rect.z1)/2),B.receiveShadow=!0,i.add(B)}const M=[["PUMPENHALLE A",16,11.98,0],["TROCKENDOCK B",62,11.98,0],["SCHLEUSENHAUS",40,29.98,0],["KAIMAUER",2.02,60,Math.PI/2],["SPÜLKANAL",65.98,82,-Math.PI/2],["GASSE",37.98,76,-Math.PI/2],["UNTERFÜHRUNG",54,44.02,Math.PI],["PIER",20,35.98,0]];for(const[P,B,G,q]of M){const X=new Se(new kn(3.2,.8),new qe({map:Oh(P),roughness:.5,emissive:1118481}));X.position.set(B,3.4,G),X.rotation.y=q===0?0:q,q===0&&G>11&&G<12&&(X.rotation.y=0),i.add(X)}const E=[[16,12.1,0],[62,12.1,0],[40,30.1,0],[2.1,50,Math.PI/2],[2.1,75,Math.PI/2],[65.9,60,-Math.PI/2],[40,52.1,0],[28,3.1,0],[52,3.1,0],[40,94.1,0]],w=n>=3?10:n===2?7:n===1?4:2;E.forEach(([P,B,G],q)=>{const X=M_();if(X.position.set(P,4.2,B),X.rotation.y=G,i.add(X),q<w){const ie=new Ii(16761722,9,16,1.6),ue=P+Math.sin(G)*.5*(G?1:0),W=B+(G?0:.5);ie.position.set(G?P+(G>0?.5:-.5):ue,4,W),i.add(ie),this.lamps.push(ie)}});for(let P=44;P<84;P+=8){const B=__();B.position.set(10.4,0,P),i.add(B)}const v=S_();v.position.set(19,-1.2,58),v.rotation.y=.05,i.add(v),this.boatObj=v;const S=b_();S.position.set(74.5,2.6,20.5),i.add(S);const L=S.getObjectByName("jib");L&&(L.rotation.y=.9);const C=w_();C.position.set(-24,0,70),i.add(C);const D=C.getObjectByName("beacon");D&&this.animated.push(D);for(const[P,B]of[[-60,20],[-80,60],[-70,110],[130,40],[140,90]]){const G=E_();G.position.set(P,0,B),i.add(G);const q=G.getObjectByName("rotor");q&&this.animated.push(q)}const O=new Se(new Ut(260,300,6,48,1,!0),new qe({color:3885628,roughness:1,side:jt}));O.position.set(40,0,52),i.add(O);const I=new Se(new Hl(300,48),new qe({color:2375754,roughness:.15,metalness:.2,normalMap:this.waterNorm,normalScale:new re(.3,.3)}));I.rotation.x=-Math.PI/2,I.position.set(40,-2.5,52),i.add(I),this.hemi=new Hu(10335428,2830902,1.35),t.add(this.hemi),this.sun=new Ss(16757626,3),this.sun.position.set(-60,38,20),this.sun.target.position.set(40,0,52),t.add(this.sun),t.add(this.sun.target),this.sun.castShadow=n>0;const U=this.sun.shadow.camera;U.left=-75,U.right=75,U.top=75,U.bottom=-75,U.near=1,U.far=220,this.sun.shadow.mapSize.set(n>=2?4096:2048,n>=2?4096:2048),this.sun.shadow.bias=-4e-4,this.sun.shadow.normalBias=.04,this.minimap=this.drawMinimap()}dressWalls(e){const t=this.w,n=[],i=[],r=[],a=[],o=[],c=(f,p)=>f>=0&&p>=0&&f<t.w&&p<t.d&&t.m.cells[p*t.w+f].ch!=="#"&&t.m.cells[p*t.w+f].top<.5,l=(f,p)=>f>=0&&p>=0&&f<t.w&&p<t.d&&t.m.cells[p*t.w+f].ch==="#",u=[[16,12],[62,12],[40,30],[2,60],[66,82],[38,76],[54,44],[20,36],[2,50],[2,75],[66,60],[40,52],[28,3],[52,3],[40,94]];let d=0;for(const[f,p]of[[1,0],[-1,0],[0,1],[0,-1]]){const g=f?t.w:t.d,m=f?t.d:t.w;for(let x=0;x<g;x++)for(let _=0;_<m;_++){const y=D=>f?l(x,D)&&c(x+f,D):l(D,x)&&c(D,x+p);if(!y(_))continue;let M=_;for(;M<m&&y(M);)M++;const E=M-_,w=f||p,v=w>0?x+1:x,S=f?t.m.cells[_*t.w+x].top:t.m.cells[x*t.w+_].top;d++;const L=(D,O,I,U,P,B=0)=>{const G=Math.min(v+w*B,v+w*(B+P)),q=Math.max(v+w*B,v+w*(B+P));return f?vn(G,I,D,q,U,O,4):vn(D,I,G,O,U,q,4)},C=(D,O)=>u.some(([I,U])=>f?Math.abs(I-v)<.6&&Math.abs(U-D)<O:Math.abs(U-v)<.6&&Math.abs(I-D)<O);if(E>=4){const D=Math.max(1,Math.round(E/6)),O=E/D;for(let I=0;I<=D;I++){const U=Math.min(M-.3,Math.max(_+.3,_+I*O));C(U,2.1)||(n.push(L(U-.3,U+.3,-.1,S,.1)),o.push(L(U-.36,U+.36,S-.32,S-.1,.15)))}for(let I=0;I<D;I++){const U=_+(I+.5)*O;if(O<3.4||S<3.9||C(U,2.9))continue;const P=(d*7+I*3)%4;if(P===0){const B=S-1.5;r.push(L(U-.85,U+.85,B,B+.75,.07));for(const G of[-1,0,1])((d+I+G)%3?a:o).push(L(U+G*.54-.22,U+G*.54+.22,B+.1,B+.65,.02,.07))}else if(P===1){r.push(L(U-.5,U+.5,2.1,2.1+.7,.08));for(let G=0;G<5;G++)o.push(L(U-.42,U+.42,2.1+.08+G*.12,2.1+.14+G*.12,.02,.08))}else P===2&&(r.push(L(U-.28,U+.28,1.5,2.25,.16)),o.push(L(U-.02,U+.02,2.25,S-.3,.05)))}}if(E>=8&&d%2)for(const[D,O]of[[2.72,.07],[2.52,.045]]){const I=new Ut(O,O,E,10);f?I.rotateX(Math.PI/2):I.rotateZ(Math.PI/2);const U=v+w*.18;I.translate(f?U:_+E/2,D,f?_+E/2:U),i.push(I.toNonIndexed());for(let P=_+1.5;P<M;P+=3)r.push(L(P-.05,P+.05,D-O-.03,D+O+.03,.27))}_=M}}const h=(f,p,g=!0)=>{if(!f.length)return;const m=new Se(Ri(f),p);m.castShadow=g,m.receiveShadow=!0,this.group.add(m)};h(n,e),h(i,new qe({color:10115636,roughness:.45,metalness:.6})),h(r,new qe({color:5069408,roughness:.5,metalness:.5}),!1),h(o,new qe({color:2107436,roughness:.5,metalness:.4}),!1),h(a,new qe({color:16761707,emissive:16753978,emissiveIntensity:1.5,roughness:.4}),!1)}drawMinimap(){const e=this.w,t=document.createElement("canvas"),n=3;t.width=e.w*n,t.height=e.d*n;const i=t.getContext("2d");for(let r=0;r<e.d;r++)for(let a=0;a<e.w;a++){const o=e.m.cells[r*e.w+a];i.fillStyle=o.ch==="#"?"rgba(0,0,0,0)":o.ch==="b"?"#173840":o.ch==="~"?"#21505a":o.ch==="A"||o.ch==="B"?"#5c4f22":o.top>1.2?"#3b4a50":o.top>.3?"#54666c":"#7d9096",i.fillRect(a*n,r*n,n,n)}i.fillStyle="#f2c230",i.font="bold 22px Arial",i.textAlign="center",i.textBaseline="middle";for(const r of e.m.sites)i.fillText(r.id,r.center.x*n,r.center.z*n);return t}update(e,t){this.waterNorm.offset.set(e*.012,e*.02);for(const n of this.animated)n.name==="rotor"?n.rotation.z=e*.6:n.name==="wheel"?n.rotation.z=e*1.4:n.name==="beacon"&&n.scale.setScalar(.85+.25*Math.max(0,Math.sin(e*2)));this.boatObj&&(this.boatObj.position.y=-1.25+Math.sin(e*.9)*.06,this.boatObj.rotation.z=Math.sin(e*.7)*.025);for(const n of this.floodMeshes)n.visible=t>-2,n.position.y=t;for(let n=0;n<this.lamps.length;n++)this.lamps[n].intensity=9*(.94+Math.sin(e*13+n*7)*.02+(Math.sin(e*.7+n)>.995?-.5:0))}}const jh=(s,e,t)=>{const n=Fa(s,e,t);return n.traverse(i=>{i.isMesh&&(i.name="")}),za(n,!0)},Fn=(s,e,t)=>s+(e-s)*t,Yh=new k(0,-1,0),Ci=new k,ds=new k,$h=new k,gd=new Bi,Kh=new k;function Zh(s,e,t){const r=s[0].position,a=Math.min(.28+.31-.004,Math.max(.12,Ci.subVectors(e,r).length()));Ci.normalize();const o=(.28*.28+a*a-.31*.31)/(2*.28*a),c=Math.sqrt(Math.max(0,1-o*o));ds.copy(t).addScaledVector(Ci,-t.dot(Ci)).normalize(),ds.multiplyScalar(.28*c).addScaledVector(Ci,.28*o),$h.copy(Ci).multiplyScalar(a).sub(ds).normalize(),ds.normalize(),s[0].quaternion.setFromUnitVectors(Yh,ds),s[1].quaternion.setFromUnitVectors(Yh,$h.applyQuaternion(gd.copy(s[0].quaternion).invert()))}class A_{constructor(e,t,n){R(this,"hr",new k(.12,.3,-.3));R(this,"hl",new k(-.05,.3,-.4));R(this,"rig");R(this,"faction");R(this,"gunId","");R(this,"gun",null);R(this,"phase",0);R(this,"hit",0);R(this,"deadT",-1);R(this,"fallDir",1);R(this,"fallSide",0);R(this,"lastPos",new k);R(this,"vel",new k);R(this,"outline",null);this.p=e,this.faction=t,this.rig=Ml(t,e.id%2),n.add(this.rig.root)}}class R_{constructor(e){R(this,"actors",new Map);R(this,"drops",new Map);R(this,"nades",new Map);R(this,"res");R(this,"resLight");R(this,"resPulse",0);R(this,"colorblind",!1);this.scene=e,this.res=fa(),this.res.visible=!1,e.add(this.res),this.resLight=new Ii(6280959,0,6,2),e.add(this.resLight)}clear(){for(const e of this.actors.values())this.scene.remove(e.rig.root);this.actors.clear();for(const e of this.drops.values())this.scene.remove(e);this.drops.clear();for(const e of this.nades.values())this.scene.remove(e);this.nades.clear(),this.res.visible=!1}onHit(e){const t=this.actors.get(e);t&&(t.hit=.18)}onKill(e,t,n){const i=this.actors.get(e);if(!i)return;i.deadT=0;const r=i.p.x-t,a=i.p.z-n,o=Math.atan2(-r,-a)-i.p.yaw;i.fallDir=Math.cos(o)>=0?-1:1,i.fallSide=Math.sin(o)*.6}beep(){this.resPulse=1}update(e,t,n,i,r){const a=new Set;for(const u of e.players){if(u.dummy&&!u.alive&&e.time-u.deadAt>1.4)continue;const d=e.side(u);let h=this.actors.get(u.id);(!h||h.faction!==d)&&(h&&this.scene.remove(h.rig.root),h=new A_(u,d,this.scene),this.actors.set(u.id,h)),a.add(u.id);const f=h.rig;if(f.root.visible=u.id!==i&&(u.alive||e.phase!=="buy"),!f.root.visible)continue;const p=Fn(u.px,u.x,t),g=Fn(u.py,u.y,t),m=Fn(u.pz,u.z,t);f.root.position.set(p,g,m),u.alive&&(h.deadT=-1,f.root.rotation.set(0,u.yaw,0));const x=u.slot===1?u.primary:u.slot===2?u.secondary:u.slot===3?{id:"messer",skin:0}:null,_=x?`${x.id}:${x.skin}`:u.slot===4?`nade:${u.nade}`:u.slot===5?"res":"";_!==h.gunId&&(h.gun&&f.hand.remove(h.gun),h.gun=null,h.gunId=_,x?h.gun=jh(x.id,x.skin,u.id*.13):u.slot===4&&u.nade?h.gun=Aa(u.nade):u.slot===5&&(h.gun=fa(),h.gun.scale.setScalar(.7)),h.gun&&(h.gun.position.set(0,.02,0),f.hand.add(h.gun))),this.animate(h,e,n,r)}for(const[u,d]of this.actors)a.has(u)||(this.scene.remove(d.rig.root),this.actors.delete(u));const o=new Set;for(const u of e.drops){o.add(u.id);let d=this.drops.get(u.id);d||(d=u.res?fa():jh(u.gun.id,u.gun.skin,u.id*.31),u.res||d.rotation.set(0,u.id*1.7,Math.PI/2),this.scene.add(d),this.drops.set(u.id,d)),d.position.set(u.x,u.y+(u.res?0:.04),u.z),u.res||(d.rotation.y+=n*0)}for(const[u,d]of this.drops)o.has(u)||(this.scene.remove(d),this.drops.delete(u));const c=new Set;for(const u of e.nades){c.add(u.id);let d=this.nades.get(u.id);d||(d=Aa(u.kind),d.scale.setScalar(1.6),this.scene.add(d),this.nades.set(u.id,d)),d.position.set(u.x,u.y+.06,u.z),u.rest||(d.rotation.x+=n*9,d.rotation.z+=n*5)}for(const[u,d]of this.nades)c.has(u)||(this.scene.remove(d),this.nades.delete(u));const l=e.res;if(this.resPulse=Math.max(0,this.resPulse-n*4),this.res.visible=l.state==="planted"||l.state==="defused"||l.state==="exploded"&&!1,l.state==="planted"||l.state==="defused"){this.res.position.set(l.x,l.y,l.z);const u=this.res.getObjectByName("core"),d=l.state==="planted";if(u){const h=u.material;h.emissiveIntensity=d?1.5+this.resPulse*6:.2,u.scale.setScalar(1+this.resPulse*.4)}this.resLight.position.set(l.x,l.y+.4,l.z),this.resLight.intensity=d?1.5+this.resPulse*10:0}else this.resLight.intensity=0}animate(e,t,n,i){const r=e.p,a=e.rig;if(!r.alive){e.deadT<0&&(e.deadT=0,e.fallDir=Math.random()<.5?-1:1),e.deadT+=n;const U=Math.min(1,e.deadT/.55),P=1-Math.pow(1-U,3),B=U>=1?0:Math.sin(U*Math.PI)*.05;a.root.rotation.set(e.fallDir*P*1.52,r.yaw,e.fallSide*P),a.root.position.y+=B,a.hips.position.y=Fn(.95,.2,P*.2),a.armR[0].rotation.set(Fn(a.armR[0].rotation.x,-2.6*e.fallDir,n*6),0,.5),a.armL[0].rotation.set(Fn(a.armL[0].rotation.x,-2.3*e.fallDir,n*6),0,-.6),a.legL[0].rotation.x=Fn(a.legL[0].rotation.x,.25,n*5),a.legR[0].rotation.x=Fn(a.legR[0].rotation.x,-.15,n*5),a.legL[1].rotation.x=-.3,a.legR[1].rotation.x=-.5,a.torso.rotation.x=Fn(a.torso.rotation.x,0,n*5),a.head.rotation.x=Fn(a.head.rotation.x,-.4*e.fallDir,n*4),e.gun&&(e.gun.visible=!1);return}e.gun&&(e.gun.visible=!0);const o=Math.hypot(r.vx,r.vz),c=Math.max(1,r.maxSpeed()),l=-Math.sin(r.yaw),u=-Math.cos(r.yaw),d=(r.vx*l+r.vz*u)/c,h=(r.vx*Math.cos(r.yaw)-r.vz*Math.sin(r.yaw))/c;e.phase+=n*(o*2.1+.001);const f=Math.min(1,o/4.5)*(r.onGround?1:.3),p=Math.sin(e.phase),g=Math.cos(e.phase),m=r.crouch;a.hips.position.y=.95-m*.42+Math.abs(g)*.03*f,a.hips.rotation.y=h*.35;const x=.62*f,_=Math.sign(d||1),y=x*_*Math.min(1,Math.abs(d)+.3);a.legL[0].rotation.set(m*1.25+p*y+.04,0,p*x*h*.6-.03),a.legR[0].rotation.set(m*1.05-p*y+.04,0,-p*x*h*.6+.03),a.legL[1].rotation.x=-m*1.95-.06-Math.max(0,g*_)*.95*f,a.legR[1].rotation.x=-m*1.75-.06-Math.max(0,-g*_)*.95*f,!r.onGround&&!r.ladder&&(a.legL[0].rotation.x=.75,a.legR[0].rotation.x=.25,a.legL[1].rotation.x=-1.1,a.legR[1].rotation.x=-.7);const M=r.pitch,E=-m*.28-.05-f*.06;e.hit=Math.max(0,e.hit-n),a.torso.rotation.set(M*.35+E-e.hit*1.2,-h*.35,0),a.head.rotation.set(M*.5-E,0,0);const w=r.slot===1&&r.primary?Le[r.primary.id].kind:r.slot===2?"pistol":r.slot===3?"knife":r.slot===4?"nade":"res",v=Math.max(0,1-(t.time-r.lastFire)/.1);let S=[.11,.37,-.27],L=[.07,.41,-.5];if(w==="pistol")S=[.03,.43,-.5],L=[-.02,.4,-.49];else if(w==="knife"){const U=(t.time-r.knifeSwing)/.3,P=U<1&&U>=0?Math.sin(U*Math.PI):0;S=[.16-P*.22,.34+P*.08,-.36-P*.2],L=[-.17,.3,-.33]}else w==="nade"?(S=r.input.fire||r.input.alt?[.3,.62,.08]:[.13,.38,-.4],L=[-.12,.4,-.42]):w==="res"&&(S=[.12,.16,-.34],L=[-.12,.16,-.34]);if(r.reloading){const U=Math.sin(i*1.6%1*Math.PI);L=[-.06+U*.08,.12+U*.2,-.24-U*.1]}(r.planting||r.defusing>0)&&(S=[.1,.08+Math.sin(i*9)*.02,-.42],L=[-.1,.08-Math.sin(i*9)*.02,-.42]);const C=M*.65-E,D=Math.sin(C),O=Math.cos(C),I=U=>{const P=U[1]-.4,B=U[2]+v*.03;return Ci.set(U[0],.4+P*O-B*D,P*D+B*O)};if(r.ladder){const U=Math.sin(i*8)*.12;S=[.17,.78+U,-.3],L=[-.17,.78-U,-.3],e.hr.set(...S),e.hl.set(...L)}else{const U=Math.min(1,n*16);e.hr.lerp(I(S),U),e.hl.lerp(I(L),U)}Zh(a.armR,e.hr,Kh.set(.55,-1,.15)),Zh(a.armL,e.hl,Kh.set(-.5,-1,.1)),a.hand.quaternion.copy(a.armR[0].quaternion).multiply(a.armR[1].quaternion).invert().multiply(gd.setFromAxisAngle(ds.set(1,0,0),C+v*.05))}}const Jh={concrete:[.62,.62,.6],wood:[.55,.4,.25],metal:[1,.75,.35],grate:[1,.7,.3],water:[.8,.9,.95],body:[.45,.06,.05],rail:[1,.7,.3],smoke:[.8,.8,.8]};class C_{constructor(e,t){R(this,"scene");R(this,"world");R(this,"N",1400);R(this,"pPos");R(this,"pVel");R(this,"pCol");R(this,"pLife");R(this,"pMax");R(this,"pSize");R(this,"pi",0);R(this,"points");R(this,"sparks");R(this,"sPos");R(this,"sVel");R(this,"sLife");R(this,"si",0);R(this,"SN",400);R(this,"tracers",[]);R(this,"ti",0);R(this,"decals",[]);R(this,"di",0);R(this,"shells",[]);R(this,"shi",0);R(this,"flashLight");R(this,"flashT",0);R(this,"boomLight");R(this,"boomT",0);R(this,"muzzleSprites",[]);R(this,"mi",0);R(this,"smoke");R(this,"smokeGeo");R(this,"fire");R(this,"fireGeo");R(this,"fireLights",[]);R(this,"onShellBounce",()=>{});this.scene=e,this.world=t;const n=this.N;this.pPos=new Float32Array(n*3),this.pVel=new Float32Array(n*3),this.pCol=new Float32Array(n*3),this.pLife=new Float32Array(n),this.pMax=new Float32Array(n),this.pSize=new Float32Array(n);const i=new Tt;i.setAttribute("position",new hn(this.pPos,3)),i.setAttribute("color",new hn(this.pCol,3)),i.setAttribute("size",new hn(this.pSize,1)),this.points=new Xs(i,wo(Bh(),Ni,.85)),this.points.frustumCulled=!1,e.add(this.points);const r=this.SN;this.sPos=new Float32Array(r*3),this.sVel=new Float32Array(r*3),this.sLife=new Float32Array(r);const a=new Tt;a.setAttribute("position",new hn(this.sPos,3)),this.sparks=new Xs(a,new Gl({color:16760944,size:.045,map:ua(),transparent:!0,blending:mi,depthWrite:!1})),this.sparks.frustumCulled=!1,e.add(this.sparks);const o=new Ut(.008,.008,1,5,1,!0);o.rotateX(Math.PI/2),o.translate(0,0,-.5);const c=new Li({color:16767120,transparent:!0,opacity:.85,blending:mi,depthWrite:!1});for(let g=0;g<48;g++){const m=new Se(o,c.clone());m.visible=!1,e.add(m),this.tracers.push({m,life:0})}const l=new kn(.11,.11),u=new Li({map:Gh(!1),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4}),d=new Li({map:Gh(!0),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4});for(let g=0;g<160;g++){const m=new Se(l,g%2?u:d);m.visible=!1,m.userData.mats=[u,d],e.add(m),this.decals.push(m)}const h=new Ut(.006,.006,.03,6),f=new qe({color:13212218,metalness:1,roughness:.3});for(let g=0;g<40;g++){const m=new Se(h,f);m.visible=!1,e.add(m),this.shells.push({m,vx:0,vy:0,vz:0,life:0,bounced:!1})}this.flashLight=new Ii(16756832,0,9,2),e.add(this.flashLight),this.boomLight=new Ii(16751168,0,30,1.6),e.add(this.boomLight);const p=new zl({map:ua("rgba(255,236,170,1)","rgba(255,140,30,0)"),blending:mi,depthWrite:!1,transparent:!0});for(let g=0;g<10;g++){const m=new Ru(p);m.visible=!1,e.add(m),this.muzzleSprites.push({s:m,life:0})}this.smokeGeo=new Tt,this.smoke=new Xs(this.smokeGeo,wo(Bh(),Ni,.92)),this.smoke.frustumCulled=!1,e.add(this.smoke),this.fireGeo=new Tt,this.fire=new Xs(this.fireGeo,wo(ua("rgba(255,200,90,1)","rgba(255,60,10,0)"),mi,1)),this.fire.frustumCulled=!1,e.add(this.fire);for(let g=0;g<3;g++){const m=new Ii(16742954,0,10,1.8);e.add(m),this.fireLights.push(m)}}burst(e,t,n,i,r,a=1.6,o=.35,c=.7,l=.6){const u=Jh[r]??Jh.concrete;for(let d=0;d<i;d++){const h=this.pi=(this.pi+1)%this.N;this.pPos.set([e,t,n],h*3),this.pVel.set([(Math.random()-.5)*a,Math.random()*a*l+.2,(Math.random()-.5)*a],h*3);const f=.85+Math.random()*.3;this.pCol.set([u[0]*f,u[1]*f,u[2]*f],h*3),this.pLife[h]=this.pMax[h]=c*(.6+Math.random()*.6),this.pSize[h]=o*(.6+Math.random()*.8)}}spark(e,t,n,i,r=4){for(let a=0;a<i;a++){const o=this.si=(this.si+1)%this.SN;this.sPos.set([e,t,n],o*3),this.sVel.set([(Math.random()-.5)*r,Math.random()*r*.8,(Math.random()-.5)*r],o*3),this.sLife[o]=.2+Math.random()*.35}}tracer(e,t,n,i,r,a){const o=Math.hypot(i-e,r-t,a-n);if(o<1.5)return;const c=this.tracers[this.ti=(this.ti+1)%this.tracers.length];c.m.position.set(e,t,n),c.m.lookAt(i,r,a),c.m.rotateY(Math.PI),c.m.scale.set(1,1,o),c.m.visible=!0,c.life=.07,c.m.material.opacity=.85}decal(e,t,n,i,r,a,o){const c=this.decals[this.di=(this.di+1)%this.decals.length];c.material=c.userData.mats[o?1:0],c.position.set(e+i*.012,t+r*.012,n+a*.012),c.lookAt(e+i,t+r,n+a),c.rotateZ(Math.random()*6.28),c.scale.setScalar(.7+Math.random()*.6),c.visible=!0}impact(e,t,n,i,r,a,o){if(o==="water"){this.burst(e,t+.05,n,8,"water",1.2,.3,.6,2.2);return}if(o==="body"){this.burst(e,t,n,5,"body",.9,.18,.4,.4);return}o!=="smoke"&&(this.burst(e+i*.05,t+r*.05,n+a*.05,o==="wood"?6:4,o,1,.22,.6,.5),(o==="metal"||o==="grate"||o==="rail")&&this.spark(e,t,n,8),this.decal(e,t,n,i,r,a,o==="metal"||o==="grate"))}muzzle(e,t,n,i=1){const r=this.muzzleSprites[this.mi=(this.mi+1)%this.muzzleSprites.length];r.s.position.set(e,t,n),r.s.scale.setScalar(.45*i*(.8+Math.random()*.4)),r.s.material.rotation=Math.random()*6,r.s.visible=!0,r.life=.045,this.flashLight.position.set(e,t,n),this.flashLight.intensity=6*i,this.flashT=.05}shell(e,t,n,i,r){const a=this.shells[this.shi=(this.shi+1)%this.shells.length];a.m.position.set(e,t,n),a.vx=i*2+(Math.random()-.5),a.vy=2+Math.random(),a.vz=r*2+(Math.random()-.5),a.life=2.5,a.bounced=!1,a.m.visible=!0}boom(e,t,n,i){this.burst(e,t+.4,n,i?70:34,"concrete",i?7:4.5,i?1.6:.9,i?2.4:1.3,.7),this.spark(e,t+.3,n,i?80:40,i?14:9),this.boomLight.position.set(e,t+1.5,n),this.boomLight.intensity=i?120:50,this.boomT=i?.5:.25}update(e,t,n,i){for(let a=0;a<this.N;a++){if(this.pLife[a]<=0){this.pSize[a]=0;continue}this.pLife[a]-=e;const o=a*3;this.pVel[o+1]-=e*(this.pCol[o]>.9&&this.pCol[o+2]>.85?6:.4),this.pVel[o]*=1-e*2,this.pVel[o+2]*=1-e*2,this.pPos[o]+=this.pVel[o]*e,this.pPos[o+1]+=this.pVel[o+1]*e,this.pPos[o+2]+=this.pVel[o+2]*e,this.pSize[a]+=e*.5,this.pLife[a]<=0&&(this.pSize[a]=0)}const r=this.points.geometry;r.attributes.position.needsUpdate=!0,r.attributes.size.needsUpdate=!0,r.attributes.color.needsUpdate=!0;for(let a=0;a<this.SN;a++){if(this.sLife[a]<=0){this.sPos[a*3+1]=-99;continue}this.sLife[a]-=e;const o=a*3;this.sVel[o+1]-=9.8*e,this.sPos[o]+=this.sVel[o]*e,this.sPos[o+1]+=this.sVel[o+1]*e,this.sPos[o+2]+=this.sVel[o+2]*e}this.sparks.geometry.attributes.position.needsUpdate=!0;for(const a of this.tracers)a.life>0&&(a.life-=e,a.m.material.opacity=Math.max(0,a.life/.07)*.85,a.life<=0&&(a.m.visible=!1));for(const a of this.muzzleSprites)a.life>0&&(a.life-=e,a.life<=0&&(a.s.visible=!1));this.flashT>0&&(this.flashT-=e,this.flashT<=0&&(this.flashLight.intensity=0)),this.boomT>0&&(this.boomT-=e,this.boomLight.intensity*=.9,this.boomT<=0&&(this.boomLight.intensity=0));for(const a of this.shells)if(a.life>0){a.life-=e,a.vy-=9.8*e;const o=a.m.position;o.x+=a.vx*e,o.y+=a.vy*e,o.z+=a.vz*e,a.m.rotation.x+=e*20,a.m.rotation.z+=e*13;const c=this.world.top(o.x,o.z)+.01;o.y<c&&(o.y=c,a.vy=-a.vy*.35,a.vx*=.5,a.vz*=.5,a.bounced||(a.bounced=!0,this.onShellBounce(o.x,o.y,o.z))),a.life<=0&&(a.m.visible=!1)}t&&this.updateSmoke(t,n,i)}updateSmoke(e,t,n){const i=this.world,r=[],a=[],o=[];for(const h of e.clouds)if(h.kind==="nebel"){const f=t-(h.end-16),p=h.end-t,g=Math.min(1,f/1.2)*Math.min(1,p/2.5);for(const m of h.cells){const x=m%i.w+.5,_=Math.floor(m/i.w)+.5,y=i.m.cells[m].top,E=(e.smokeHoles.has(m)?.6:3.4)*g,w=(m*9301+49297)%233280/233280;for(let v=0;v<2;v++){r.push(x+Math.sin(t*.3+w*6+v)*.25,y+.9+v*1.4+Math.sin(t*.4+w*3)*.1,_+Math.cos(t*.27+w*5+v)*.25),a.push(E*(.9+w*.3));const S=.78+w*.12-v*.06;o.push(S,S*1.01,S*1.03)}}}Qh(this.smokeGeo,r,a,o);const c=[],l=[],u=[];let d=0;for(const h of e.clouds)if(h.kind==="brand"&&h.cells.length){for(const f of h.cells){const p=f%i.w+.5,g=Math.floor(f/i.w)+.5,m=i.m.cells[f].top;for(let x=0;x<2;x++){const _=Math.sin(t*17+f*1.3+x*2);c.push(p+(x-.5)*.4,m+.25+x*.35+_*.05,g+Math.sin(f+x)*.3),l.push(.9+_*.25-x*.2),u.push(1,.75-x*.2,.35)}}if(d<this.fireLights.length){const f=this.fireLights[d++];f.position.set(h.x,h.y+.8,h.z),f.intensity=14+Math.sin(t*23)*4}}for(;d<this.fireLights.length;d++)this.fireLights[d].intensity=0;Qh(this.fireGeo,c,l,u)}smokeAt(e,t,n,i){var o;const r=this.world,a=Math.floor(i)*r.w+Math.floor(t);if(r.smoke[a]>0&&!e.smokeHoles.has(a)&&n<((o=r.m.cells[a])==null?void 0:o.top)+3.4){const c=e.clouds.find(l=>l.kind==="nebel"&&l.cells.includes(a));return c?Math.min(1,(e.time-(c.end-16))/1.2)*Math.min(1,(c.end-e.time)/2.5):0}return 0}}function Qh(s,e,t,n){s.setAttribute("position",new rt(e,3)),s.setAttribute("size",new rt(t,1)),s.setAttribute("color",new rt(n,3)),s.computeBoundingSphere()}function wo(s,e,t){return new an({uniforms:{uPost:ca,map:{value:s},opacity:{value:t},scale:{value:600}},transparent:!0,depthWrite:!1,blending:e,vertexColors:!0,vertexShader:"attribute float size; varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * 600.0 / max(0.3, -mv.z); gl_Position = projectionMatrix * mv; }",fragmentShader:`${hd} uniform sampler2D map; uniform float opacity; varying vec3 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(npDisplay(vC * t.rgb, 0.9), t.a * opacity); if (gl_FragColor.a < 0.01) discard; }`})}const P_={pistol:{pos:[.125,-.135,-.43],support:0,supportY:-.06},smg:{pos:[.14,-.165,-.38],support:-.24,supportY:.03},rifle:{pos:[.14,-.17,-.4],support:-.34,supportY:.03},shotgun:{pos:[.14,-.17,-.41],support:-.33,supportY:.02},sniper:{pos:[.14,-.165,-.38],support:-.36,supportY:.01},mg:{pos:[.16,-.19,-.43],support:-.32,supportY:0},knife:{pos:[.16,-.15,-.3],support:0,supportY:0},nade:{pos:[.15,-.16,-.3],support:0,supportY:0},res:{pos:[.02,-.2,-.36],support:.1,supportY:0}};class cs{constructor(e=120,t=14){R(this,"v",0);R(this,"x",0);this.k=e,this.d=t}step(e,t){const n=Math.max(1,Math.ceil(t*120)),i=t/n;for(let r=0;r<n;r++)this.v+=((e-this.x)*this.k-this.v*this.d)*i,this.x+=this.v*i;return this.x}kickBy(e){this.v+=e}}class N_{constructor(){R(this,"scene",new vs);R(this,"camera");R(this,"root",new yt);R(this,"holder",new yt);R(this,"model",null);R(this,"key","");R(this,"armL");R(this,"armR");R(this,"faction",0);R(this,"glove",0);R(this,"knife",0);R(this,"flash");R(this,"flashLight");R(this,"flashT",0);R(this,"sx",new cs(90,12));R(this,"sy",new cs(90,12));R(this,"kz",new cs(260,18));R(this,"kp",new cs(240,17));R(this,"land",new cs(150,13));R(this,"drawS",new cs(70,11));R(this,"bobPhase",0);R(this,"throwT",-9);R(this,"swingT",-9);R(this,"swingHeavy",!1);R(this,"lastDraw",-9);R(this,"magOut",!1);this.camera=new cn(56,1,.01,10),this.scene.add(new Hu(12374236,3160124,1.6));const e=new Ss(16763034,2.4);e.position.set(-1,1.2,.6),this.scene.add(e);const t=new Ss(9419007,1);t.position.set(1,.4,-1),this.scene.add(t),this.scene.add(this.root),this.root.add(this.holder);const n=qh(0,0);this.armL=n.left,this.armR=n.right,this.holder.add(this.armL),this.holder.add(this.armR),this.flash=new Ru(new zl({map:ua("rgba(255,240,190,1)","rgba(255,150,40,0)"),blending:mi,depthWrite:!1,transparent:!0})),this.flash.visible=!1,this.scene.add(this.flash),this.flashLight=new Ii(16756832,0,2,2),this.scene.add(this.flashLight)}setEnv(e){this.scene.environment=e}setLook(e,t,n){if(e===this.faction&&t===this.glove&&n===this.knife&&this.armL)return;this.faction=e,this.glove=t,this.knife=n,this.holder.remove(this.armL),this.holder.remove(this.armR);const i=qh(e,t);this.armL=i.left,this.armR=i.right,this.holder.add(this.armL),this.holder.add(this.armR),this.key=""}resize(e){const t=Math.max(0,1-e);this.camera.aspect=e,this.camera.fov=56+t*30,this.camera.updateProjectionMatrix(),this.root.position.x=-t*.11,this.root.position.z=-t*.16}onFire(e,t){var a,o;const n=Le[t];this.kz.kickBy(n.kind==="sniper"?5:n.kind==="shotgun"?4.5:n.kind==="pistol"?2.6:2.2),this.kp.kickBy(n.kind==="sniper"||n.kind==="shotgun"?9:n.kind==="pistol"?7:3.5+Math.random()),this.sx.kickBy((Math.random()-.5)*.6);const i=(a=this.model)==null?void 0:a.getObjectByName("muzzle");i&&!n.silent?(i.getWorldPosition(this.flash.position),this.flash.scale.setScalar(n.kind==="smg"||n.kind==="pistol"?.12:.2),this.flash.material.rotation=Math.random()*6,this.flash.visible=!0,this.flashLight.position.copy(this.flash.position),this.flashLight.intensity=3,this.flashT=.04):i&&n.silent&&(i.getWorldPosition(this.flash.position),this.flash.scale.setScalar(.05),this.flash.visible=!0,this.flashT=.03);const r=(o=this.model)==null?void 0:o.getObjectByName("bolt");r&&(r.userData.kick=1)}onThrow(){this.throwT=performance.now()/1e3}onKnife(e){this.swingT=performance.now()/1e3,this.swingHeavy=e}onLand(e){this.land.kickBy(-Math.min(3,e*.9))}update(e,t,n,i,r,a,o){var ie,ue;const c=performance.now()/1e3,l=t.time;if(this.root.visible=!o&&e.alive,!this.root.visible)return;const u=e.slot===1?e.primary:e.slot===2?e.secondary:e.slot===3?{id:"messer",skin:[0,10,12][this.knife]??0}:null,d=u?`${u.id}:${u.skin}`:e.slot===4?`nade:${e.nade}`:e.slot===5?"res":"",h=u?Le[u.id].kind:e.slot===4?"nade":"res";d!==this.key&&(this.model&&this.holder.remove(this.model),this.key=d,this.model=null,u?this.model=Fa(u.id,u.skin,e.id*.13+.2):e.slot===4&&e.nade?(this.model=Aa(e.nade),this.model.scale.setScalar(1.3)):e.slot===5&&(this.model=fa(),this.model.scale.setScalar(.62)),this.model&&(this.model.traverse(W=>{W.castShadow=!1,W.frustumCulled=!1}),this.holder.add(this.model)),this.drawS.x=1,this.drawS.v=0,this.lastDraw=l);const f=P_[h],p=this.sx.step(-i*.0016,n),g=this.sy.step(r*.0016,n),m=Math.hypot(e.vx,e.vz),x=e.onGround?Math.min(1,m/5):0;this.bobPhase+=n*(6+m*1.4)*(x>.05?1:.2);const _=Math.sin(this.bobPhase)*.011*x*a,y=-Math.abs(Math.cos(this.bobPhase))*.012*x*a+Math.sin(c*1.6)*.0015,M=this.kz.step(0,n),E=this.kp.step(0,n),w=this.land.step(0,n),v=this.drawS.step(0,n);let S=f.pos[0]+_+p*.6,L=f.pos[1]+y+g*.5+w*.02-v*.22-e.crouch*.008,C=f.pos[2]+M*.012,D=E*.012+g*1.2-v*.9+w*.02,O=p*1.5,I=p*.8+_*2-v*.3;const U=u?Le[u.id]:null;let P=f.support,B=f.supportY,G=0;if(e.reloading&&U&&U.mag>0)if(U.shellReload){const W=(e.reloadAdd-l)/U.reload;I+=.35,D+=.1,P=-.05-Math.max(0,Math.sin(W*Math.PI))*.08,B=-.06}else{const W=1-Math.max(0,e.reloadEnd-l)/U.reload,he=Math.sin(Math.min(1,W*1.25)*Math.PI);I+=he*.55,D+=he*.18,L-=he*.02,W>.15&&W<U.reloadAt&&(G=Math.min(1,(W-.15)/.15),P=f.support*.3,B=-.12-G*.05),W>=U.reloadAt-.05&&(G=Math.max(0,1-(W-U.reloadAt+.05)/.08),P=f.support*.5,B=-.07),W>U.reloadAt+.05&&W<U.reloadAt+.2&&(D+=.06),W>.88&&(P=f.support),!this.magOut&&W>.15&&(this.magOut=!0),W>U.reloadAt&&(this.magOut=!1)}else this.magOut=!1;const q=(ie=this.model)==null?void 0:ie.getObjectByName("mag");q&&(q.userData.y===void 0&&(q.userData.y=q.position.y),q.position.y=q.userData.y-G*.25,q.visible=G<.95);const X=(ue=this.model)==null?void 0:ue.getObjectByName("bolt");if(X&&(X.userData.z===void 0&&(X.userData.z=X.position.z),X.userData.kick=Math.max(0,(X.userData.kick??0)-n*14),X.position.z=X.userData.z+X.userData.kick*(h==="shotgun"?.08:.03)),e.inspectEnd>l&&u){const W=1-(e.inspectEnd-l)/2.4,he=Math.sin(W*Math.PI);O+=he*1.1*(W<.5,1),I+=he*.5+Math.sin(W*Math.PI*2)*.25,S-=he*.06,L+=he*.03}if(h==="knife"){const W=(c-this.swingT)/(this.swingHeavy?.6:.32);if(W<1){const he=Math.sin(W*Math.PI);this.swingHeavy?(C-=he*.16,D-=he*.4):(S-=he*.2,O+=he*1.1,I-=he*.6)}}if(h==="nade"){(e.input.fire||e.input.alt)&&(L+=.05,C+=.06,D-=.5);const he=(c-this.throwT)/.5;if(he<1){const K=Math.sin(he*Math.PI);C-=K*.25,L+=K*.1,D-=K*.9}}if(h==="res"&&e.planting>0){const W=Math.min(1,(l-e.planting)/.4);L-=W*.1,C-=W*.06,D+=W*.5}t.time-this.lastDraw<.05,this.holder.position.set(S,L,C),this.holder.rotation.set(D,O,I),this.model&&(this.model.position.set(0,0,0),this.model.rotation.set(0,0,0)),this.armR.position.set(0,-.02,.03),this.armR.rotation.set(.25,.25,.1),h==="knife"||h==="nade"?(this.armL.position.set(-.32,-.12,.05),this.armL.rotation.set(.4,-.4,-.2)):h==="pistol"?(this.armL.position.set(-.02,-.04,.05),this.armL.rotation.set(.3,-.45,-.3)):h==="res"?(this.armL.position.set(-.16,-0,.04),this.armL.rotation.set(.2,-.3,-.1),this.armR.position.set(.16,-0,.04)):(this.armL.position.set(-.03,B-.01,P+.02),this.armL.rotation.set(.35,-.55,-.35)),this.flashT>0&&(this.flashT-=n,this.flashT<=0&&(this.flash.visible=!1,this.flashLight.intensity=0))}}const hs=44100;let Eo=12345;const xt=()=>(Eo=Eo*16807%2147483647,Eo/2147483647*2-1),L_={moewe:{low:1800,body:.5,decay:.07,crack:.25,thump:.25,mech:.6,vol:.45},krabbe:{low:2600,body:.8,decay:.09,crack:.6,thump:.4,mech:.5,vol:.7},anker:{low:1500,body:1,decay:.22,crack:.9,thump:1,mech:.4,vol:1},stint:{low:3200,body:.7,decay:.07,crack:.5,thump:.3,mech:.6,vol:.62},kescher:{low:1200,body:1,decay:.3,crack:.6,thump:1,mech:.3,vol:1},lotse:{low:2400,body:.85,decay:.12,crack:.8,thump:.6,mech:.4,vol:.85},brecher:{low:1900,body:.95,decay:.15,crack:.9,thump:.75,mech:.4,vol:.92},dorn:{low:2800,body:.9,decay:.2,crack:1,thump:.6,mech:.5,vol:.95},leuchtturm:{low:1300,body:1,decay:.42,crack:1,thump:1,mech:.6,vol:1},walross:{low:1700,body:1,decay:.14,crack:.8,thump:.85,mech:.5,vol:.95},messer:{low:6e3,body:.1,decay:.05,crack:0,thump:0,mech:0,vol:.3}};class I_{constructor(e){R(this,"ctx");R(this,"master");R(this,"sfx");R(this,"music");R(this,"amb");R(this,"verb");R(this,"verbIn");R(this,"bufs",new Map);R(this,"musicSrc",null);R(this,"musicKey","");R(this,"ambSrc",[]);R(this,"listener",{x:0,y:0,z:0});R(this,"occlude",()=>!1);R(this,"indoor",.3);this.ctx=new AudioContext({latencyHint:"interactive"}),this.master=this.ctx.createGain(),this.master.connect(this.ctx.destination);const t=this.ctx.createDynamicsCompressor();t.threshold.value=-14,t.ratio.value=4,t.connect(this.master),this.sfx=this.ctx.createGain(),this.sfx.connect(t),this.music=this.ctx.createGain(),this.music.connect(this.master),this.amb=this.ctx.createGain(),this.amb.connect(this.master),this.verb=this.ctx.createConvolver(),this.verb.buffer=this.impulse(1.8,2.6),this.verbIn=this.ctx.createGain(),this.verbIn.gain.value=.5,this.verbIn.connect(this.verb),this.verb.connect(t),this.setVolumes(e),this.build()}setVolumes(e){this.master.gain.value=e.master,this.sfx.gain.value=e.sfx,this.music.gain.value=e.music*.5,this.amb.gain.value=e.amb*.6}resume(){this.ctx.state!=="running"&&this.ctx.resume()}impulse(e,t){const n=Math.floor(hs*e),i=this.ctx.createBuffer(2,n,hs);for(let r=0;r<2;r++){const a=i.getChannelData(r);for(let o=0;o<n;o++)a[o]=xt()*Math.pow(1-o/n,t)*(o<200?o/200:1)}return i}make(e,t){const n=Math.max(1,Math.floor(hs*e)),i=this.ctx.createBuffer(1,n,hs),r=i.getChannelData(0);for(let o=0;o<n;o++)r[o]=t(o/hs,o);let a=0;for(let o=0;o<n;o++)a=Math.max(a,Math.abs(r[o]));if(a>.98)for(let o=0;o<n;o++)r[o]*=.98/a;return i}lp(e){const t=1-Math.exp(-2*Math.PI*e/hs);let n=0;return i=>n+=t*(i-n)}hp(e){const t=this.lp(e);return n=>n-t(n)}build(){for(const[h,f]of Object.entries(L_))if(h!=="messer")for(const p of[!1,!0]){const g=this.lp(p?900:f.low),m=this.hp(2500),x=this.lp(180),_=p?f.decay*3+.5:f.decay*2.4+.12;this.bufs.set(`shot:${h}:${p?1:0}`,this.make(_,y=>{const M=y<.006?m(xt())*f.crack*(1-y/.006)*(p?.2:1.6):0,E=g(xt())*f.body*Math.exp(-y/(f.decay*(p?1.8:1)))*1.6,w=110*Math.exp(-y*18)+42,v=Math.sin(2*Math.PI*w*y)*f.thump*Math.exp(-y/.09)*(p?.6:1.1),S=!p&&y>.03&&y<.036?m(xt())*f.mech*.5:0,L=p?x(xt())*.4*Math.exp(-Math.abs(y-.25)/.12):0;return(M+E+v+S+L)*f.vol}))}const e={concrete:[1400,.05,0],metal:[3200,.09,1],grate:[2600,.12,.8],wood:[700,.07,0],water:[900,.22,0],rail:[3e3,.08,1]};for(const[h,[f,p,g]]of Object.entries(e))for(let m=0;m<4;m++){const x=this.lp(f*(.85+m*.1)),_=this.lp(400+m*60),y=380+m*70+(h==="grate"?260:0);this.bufs.set(`step:${h}:${m}`,this.make(h==="water"?.4:.2,M=>{const E=x(xt())*Math.exp(-M/p)*(M<.002?M/.002:1),w=M>.06?_(xt())*.5*Math.exp(-(M-.06)/p):0,v=g?Math.sin(2*Math.PI*y*M)*g*.25*Math.exp(-M/.08):0,S=h==="water"?x(xt())*.8*Math.exp(-Math.abs(M-.08)/.07):0;return(E+w+v+S)*.9}))}const t={concrete:[2500,.04],metal:[5e3,.12],wood:[1100,.05],grate:[4200,.1],water:[1500,.18],body:[500,.06],smoke:[800,.02],rail:[4e3,.1]};for(const[h,[f,p]]of Object.entries(t)){const g=this.lp(f),m=1800+f*.3;this.bufs.set(`imp:${h}`,this.make(.25,x=>g(xt())*Math.exp(-x/p)*1.2+(h==="metal"||h==="grate"||h==="rail"?Math.sin(2*Math.PI*m*x)*.3*Math.exp(-x/.07):0)))}const n=(h,f)=>{const p=this.hp(h);return this.make(f+.03,g=>p(xt())*Math.exp(-g/f)*.8)};this.bufs.set("magout",n(1500,.03)),this.bufs.set("magin",n(2200,.025)),this.bufs.set("bolt",this.make(.18,h=>{const f=this.hp(1800);return(h<.02?f(xt()):0)+(h>.09&&h<.11?xt()*.7:0)})),this.bufs.set("shell",this.make(.12,h=>Math.sin(2*Math.PI*3800*h)*.3*Math.exp(-h/.03)+Math.sin(2*Math.PI*5200*h)*.15*Math.exp(-h/.02))),this.bufs.set("empty",n(3e3,.01)),this.bufs.set("draw",(()=>{const h=this.lp(3e3);return this.make(.3,f=>h(xt())*.4*Math.sin(Math.PI*Math.min(1,f/.3)))})()),this.bufs.set("swish",(()=>{const h=this.lp(2500);return this.make(.22,f=>h(xt())*Math.sin(Math.PI*f/.22)*.9)})()),this.bufs.set("jump",(()=>{const h=this.lp(600);return this.make(.12,f=>h(xt())*Math.exp(-f/.04))})()),this.bufs.set("hit",this.make(.08,h=>Math.sin(2*Math.PI*1900*h)*Math.exp(-h/.025)*.5)),this.bufs.set("head",this.make(.3,h=>(Math.sin(2*Math.PI*2600*h)*.5+Math.sin(2*Math.PI*3900*h)*.3)*Math.exp(-h/.08))),this.bufs.set("hurt",(()=>{const h=this.lp(400);return this.make(.2,f=>h(xt())*Math.exp(-f/.05)*1.4)})()),this.bufs.set("kill",this.make(.35,h=>Math.sin(2*Math.PI*(500+h*900)*h)*Math.exp(-h/.12)*.4)),this.bufs.set("ui",this.make(.06,h=>Math.sin(2*Math.PI*1200*h)*Math.exp(-h/.015)*.4)),this.bufs.set("buy",this.make(.2,h=>(Math.sin(2*Math.PI*880*h)+Math.sin(2*Math.PI*1320*h)*(h>.06?1:0))*Math.exp(-h/.08)*.3)),this.bufs.set("beep",this.make(.14,h=>(Math.sin(2*Math.PI*1760*h)*.6+Math.sin(2*Math.PI*2640*h)*.25)*(h<.1?1:Math.exp(-(h-.1)/.01)))),this.bufs.set("hum",this.make(1,h=>(Math.sin(2*Math.PI*110*h)+Math.sin(2*Math.PI*165*h)*.5)*.25)),this.bufs.set("boom",(()=>{const h=this.lp(260),f=this.lp(2e3);return this.make(3.5,p=>h(xt())*2.2*Math.exp(-p/.9)+f(xt())*Math.exp(-p/.08)+Math.sin(2*Math.PI*(60*Math.exp(-p*2)+28)*p)*Math.exp(-p/.7))})()),this.bufs.set("defuse",this.make(.8,h=>Math.sin(2*Math.PI*(1200-h*900)*h)*Math.exp(-h/.3)*.5));const i=this.lp(250),r=this.lp(1500);this.bufs.set("pop:spreng",this.make(2.2,h=>i(xt())*2*Math.exp(-h/.5)+r(xt())*Math.exp(-h/.05)*1.4+Math.sin(2*Math.PI*(70*Math.exp(-h*3)+30)*h)*Math.exp(-h/.4)));const a=this.hp(3e3);this.bufs.set("pop:blitz",this.make(1.2,h=>a(xt())*Math.exp(-h/.04)*1.5+Math.sin(2*Math.PI*3100*h)*.2*Math.exp(-h/.6)));const o=this.lp(5e3),c=this.hp(800);this.bufs.set("pop:nebel",this.make(2.5,h=>c(o(xt()))*.6*Math.min(1,h/.05)*Math.exp(-h/1.2)));const l=this.lp(1200);this.bufs.set("pop:brand",this.make(1,h=>l(xt())*Math.exp(-h/.25)*1.2+(xt()>.995?xt():0))),this.bufs.set("pop:koeder",this.make(.2,h=>Math.sin(2*Math.PI*900*h)*Math.exp(-h/.05)*.3)),this.bufs.set("fire",(()=>{const h=this.lp(1600);return this.make(2,f=>h(xt())*.35+(xt()>.997?xt()*.8:0)*Math.sin(Math.PI*f/2))})()),this.bufs.set("bounce",this.make(.08,h=>Math.sin(2*Math.PI*2100*h)*Math.exp(-h/.02)*.5+xt()*.2*Math.exp(-h/.01))),this.bufs.set("ring",this.make(3,h=>Math.sin(2*Math.PI*4100*h)*.25*Math.exp(-h/1.4))),this.bufs.set("throw",(()=>{const h=this.lp(1800);return this.make(.25,f=>h(xt())*Math.sin(Math.PI*f/.25)*.6)})());const u=this.lp(500),d=this.lp(180);this.bufs.set("amb:waves",this.make(8,h=>u(xt())*(.45+.4*Math.sin(2*Math.PI*h/4)**2)*1.3*Math.min(1,h*2,(8-h)*2))),this.bufs.set("amb:wind",this.make(8,h=>d(xt())*(.6+.4*Math.sin(2*Math.PI*h/8+1))*1.6*Math.min(1,h*2,(8-h)*2))),this.bufs.set("gull",this.make(.9,h=>{const f=1700+600*Math.sin(h*9)-h*500;return Math.sin(2*Math.PI*f*h+Math.sin(2*Math.PI*30*h)*2)*Math.exp(-h/.4)*.3*(h%.3<.22?1:.2)})),this.bufs.set("drip",this.make(.15,h=>Math.sin(2*Math.PI*(1400-h*3e3)*h)*Math.exp(-h/.03)*.3)),this.buildMusic()}buildMusic(){const e=l=>220*Math.pow(2,(l-9)/12),t=(l,u,d)=>{let h=0;for(const f of l)for(const p of[-.003,.003]){const g=u*f*(1+p)%1;h+=(g*2-1)*.12}return h*d},n=[[9,12,16],[5,9,12],[0,4,7],[4,7,11]].map(l=>l.map(u=>e(u-12))),i=this.lp(900),r=this.lp(2400);this.bufs.set("music:menu",this.make(16,l=>{const u=Math.floor(l/4)%4,d=l%4,h=Math.min(1,d/.8)*Math.min(1,(4-d)/.6+.3),f=n[u],p=Math.floor(l/.25),g=l%.25,m=f[p%3]*(p%6<3?2:4),x=Math.sin(2*Math.PI*m*l)*Math.exp(-g/.12)*.22*(p%8===7?0:1),_=Math.sin(2*Math.PI*f[0]/2*l)*.25*Math.min(1,d/.1)*Math.exp(-d/3);return i(t(n[u],l,h))+r(x)+_}));const a=this.lp(1400);this.bufs.set("music:start",this.make(2.2,l=>a(t([e(-3),e(4),e(9),e(12)],l,Math.min(1,l/.15)*Math.exp(-l/1.1)))*1.6)),this.bufs.set("music:tense",this.make(1,l=>{const u=l%.5;return Math.sin(2*Math.PI*55*l)*Math.exp(-u/.09)*.7*(u<.25?1:.5)+Math.sin(2*Math.PI*e(21)*l)*.05*Math.exp(-l/.4)}));const o=this.lp(2e3);this.bufs.set("music:win",this.make(3,l=>{const u=[e(0),e(4),e(7),e(12)],d=Math.min(3,Math.floor(l/.18));return o(t([u[d],u[d]*1.5],l,Math.exp(-Math.max(0,l-d*.18)/.9)))*1.4}));const c=this.lp(900);this.bufs.set("music:loss",this.make(3,l=>{const u=[e(7),e(3),e(0),e(-5)],d=Math.min(3,Math.floor(l/.3));return c(t([u[d],u[d]*1.2],l,Math.exp(-Math.max(0,l-d*.3)/1.1)))*1.4}))}play(e,t={}){const n=this.bufs.get(e);if(!n||this.ctx.state!=="running")return null;const i=this.ctx.createBufferSource();i.buffer=n,i.playbackRate.value=t.rate??1;const r=this.ctx.createGain();r.gain.value=t.vol??1,i.connect(r);let a=r;if(t.x!==void 0){const c=this.ctx.createPanner();c.panningModel="HRTF",c.distanceModel="inverse",c.refDistance=2.5,c.maxDistance=t.range??80,c.rolloffFactor=1.2,c.positionX.value=t.x,c.positionY.value=t.y??1,c.positionZ.value=t.z??0;const l=Math.hypot(t.x-this.listener.x,(t.z??0)-this.listener.z);if(l>(t.range??80))return null;if(!t.noOcclude&&l>1.5&&this.occlude(t.x,t.y??1,t.z??0)){const u=this.ctx.createBiquadFilter();u.type="lowpass",u.frequency.value=700,r.connect(u),u.connect(c),r.gain.value*=.7}else r.connect(c);a=c}a.connect(t.bus??this.sfx);const o=t.verb??this.indoor*.5;if(o>0){const c=this.ctx.createGain();c.gain.value=o,a.connect(c),c.connect(this.verbIn)}return i.start(),i}shot(e,t,n,i,r){const a=Math.hypot(t-this.listener.x,i-this.listener.z),o=a>28&&!r;this.play(`shot:${e}:${o?1:0}`,r?{vol:.9,rate:.97+Math.random()*.06,verb:.25+this.indoor*.4}:{x:t,y:n,z:i,vol:1.6,range:140,rate:.96+Math.random()*.08,verb:.3})}step(e,t,n,i,r,a){const o=`step:${e}:${Math.floor(Math.random()*4)}`;r?this.play(o,{vol:.32,verb:.05}):this.play(o,{x:t,y:n,z:i,vol:a?2.6:1.4,range:26,verb:.05})}nade(e,t,n,i){this.play(`pop:${e}`,{x:t,y:n,z:i,vol:e==="spreng"?2.2:1.2,range:120,verb:.5})}startAmbience(){this.stopAmbience();for(const[e,t]of[["amb:waves",.6],["amb:wind",.35]]){const n=this.ctx.createBufferSource();n.buffer=this.bufs.get(e),n.loop=!0;const i=this.ctx.createGain();i.gain.value=t,n.connect(i),i.connect(this.amb),n.start(),this.ambSrc.push(n)}}stopAmbience(){for(const e of this.ambSrc)try{e.stop()}catch{}this.ambSrc=[]}playMusic(e){if(this.musicKey===e)return;if(this.musicKey=e,this.musicSrc){const i=this.musicSrc;try{i.stop(this.ctx.currentTime+.4)}catch{}this.musicSrc=null}if(!e)return;const t=this.ctx.createBufferSource();t.buffer=this.bufs.get(`music:${e}`),t.loop=!0;const n=this.ctx.createGain();n.gain.value=0,n.gain.linearRampToValueAtTime(e==="tense"?.7:.55,this.ctx.currentTime+1),t.connect(n),n.connect(this.music),t.start(),this.musicSrc=t}sting(e){this.play(`music:${e}`,{bus:this.music,vol:.7})}setListener(e,t,n,i){this.listener={x:e,y:t,z:n};const r=this.ctx.listener,a=this.ctx.currentTime;r.positionX&&(r.positionX.setTargetAtTime(e,a,.01),r.positionY.setTargetAtTime(t,a,.01),r.positionZ.setTargetAtTime(n,a,.01),r.forwardX.setTargetAtTime(-Math.sin(i),a,.01),r.forwardY.setTargetAtTime(0,a,.01),r.forwardZ.setTargetAtTime(-Math.cos(i),a,.01),r.upX.value=0,r.upY.value=1,r.upZ.value=0)}close(){this.stopAmbience(),this.ctx.close()}}const di=Math.PI/180,eu=s=>s in Le?Le[s].name:s in Et?Et[s].name:s==="fall"?"Sturz":s==="boom"?"Resonator":s;class D_{constructor(e,t,n){R(this,"canvas");R(this,"overlay");R(this,"octx");R(this,"renderer");R(this,"scene",new vs);R(this,"camera");R(this,"composer",null);R(this,"bloom",null);R(this,"world");R(this,"mapView");R(this,"actors");R(this,"fx");R(this,"vm",new N_);R(this,"audio",null);R(this,"game",null);R(this,"bots",null);R(this,"me",null);R(this,"settings");R(this,"profile");R(this,"yaw",0);R(this,"pitch",0);R(this,"keys",new Set);R(this,"mouse",[!1,!1]);R(this,"mdx",0);R(this,"mdy",0);R(this,"pendingSlot",0);R(this,"nadeIdx",0);R(this,"lastSlot",2);R(this,"touch",{mx:0,my:0,fire:!1,alt:!1,jump:!1,crouch:!1,use:!1,reload:!1});R(this,"acc",0);R(this,"last",0);R(this,"raf",0);R(this,"running",!1);R(this,"paused",!1);R(this,"uiOpen",!1);R(this,"menuMode",!0);R(this,"timeScale",1);R(this,"frameT",0);R(this,"fps",0);R(this,"fpsAcc",0);R(this,"fpsN",0);R(this,"killfeed",[]);R(this,"radio",[]);R(this,"banner",null);R(this,"hitT",-9);R(this,"hitHead",!1);R(this,"hitKill",!1);R(this,"dmgDirs",[]);R(this,"shake",0);R(this,"spectate",-1);R(this,"xpGain",0);R(this,"sounds",[]);R(this,"autopilot",!1);R(this,"noclip",!1);R(this,"showNav",!1);R(this,"showHits",!1);R(this,"navMesh",null);R(this,"hitMarks",[]);R(this,"showcase",[]);R(this,"onLockChange",()=>{});R(this,"onAction",()=>{});R(this,"onMatchEnd",()=>{});R(this,"envMap",null);R(this,"spotted",new Map);R(this,"lastSpot",0);R(this,"dyn",1);R(this,"dynLow",0);R(this,"dynBefore",0);R(this,"dynOff",!1);R(this,"handlers",[]);R(this,"gullT",0);R(this,"dripT",0);this.canvas=e,this.overlay=t,this.octx=t.getContext("2d"),this.settings=n,this.profile=gi(),this.renderer=new Kl({canvas:e,antialias:!0,powerPreference:"high-performance",stencil:!1}),this.renderer.outputColorSpace=Ft,this.renderer.toneMapping=Es,this.renderer.toneMappingExposure=1.05,this.renderer.shadowMap.enabled=n.quality>0,this.renderer.shadowMap.type=$s,this.camera=new cn(70,16/9,.05,900),this.camera.rotation.order="YXZ",this.world=new ad(rd()),this.buildSky(),this.mapView=new T_(this.world,this.scene,n.quality),this.actors=new R_(this.scene),this.fx=new C_(this.scene,this.world),this.fx.onShellBounce=(i,r,a)=>{var o;return(o=this.audio)==null?void 0:o.play("shell",{x:i,y:r,z:a,vol:.5,range:10,noOcclude:!0})},this.vm.setEnv(this.envMap),this.setupPost(),this.applySettings(n),this.buildShowcase(),this.bindInput(),this.resize()}buildSky(){ca.value=0;const e=new Se(new Gn(600,32,16),new an({side:jt,depthWrite:!1,uniforms:{uPost:ca,sun:{value:new k(-60,38,20).normalize()}},vertexShader:"varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }",fragmentShader:`${hd} uniform vec3 sun; varying vec3 vD; void main(){ float h = clamp(vD.y, -0.2, 1.0); vec3 top = vec3(0.22,0.33,0.43), mid = vec3(0.62,0.62,0.62), hor = vec3(0.95,0.66,0.45); vec3 c = mix(hor, mid, smoothstep(0.0,0.18,h)); c = mix(c, top, smoothstep(0.18,0.7,h)); float s = max(dot(normalize(vD), sun), 0.0); c += vec3(1.0,0.62,0.32) * pow(s, 220.0) * 6.0 + vec3(1.0,0.5,0.25) * pow(s, 8.0) * 0.35; float cl = sin(vD.x*9.0+vD.z*5.0)*sin(vD.z*7.0-vD.x*3.0); c = mix(c, c*0.82, smoothstep(0.2,0.9,cl)*smoothstep(0.05,0.35,h)*0.6); gl_FragColor = vec4(npDisplay(c, 0.78 + 0.17 * smoothstep(0.985, 0.999, s)),1.0); }`}));e.frustumCulled=!1,this.scene.add(e),this.scene.fog=new Fl(9411491,45,330);const t=new ki(this.renderer),n=new vs;n.add(e.clone());const i=new Se(new _i(40,2,40),new Li({color:3818054}));i.position.y=-12,n.add(i),this.envMap=t.fromScene(n,.02).texture,this.scene.environment=this.envMap,t.dispose()}setupPost(){if(this.composer&&(this.composer.dispose(),this.composer=null,this.bloom=null),ca.value=this.settings.quality<3?0:1,this.settings.quality<3)return;const e=this.renderer.getDrawingBufferSize(new re),t=new ln(e.x,e.y,{samples:4,type:on});this.composer=new jv(this.renderer,t),this.composer.addPass(new Yv(this.scene,this.camera)),this.bloom=new bs(new re(e.x,e.y),.32,.45,.88),this.composer.addPass(this.bloom),this.composer.addPass(new n_)}buildShowcase(){const e=Ml(0,0),t=Ml(1,0);e.root.position.set(8.3,0,45.2),e.root.rotation.y=-.35,t.root.position.set(9.7,0,46.3),t.root.rotation.y=.3;for(const n of[e,t])n.armR[0].rotation.x=.25,n.armL[0].rotation.x=.15,n.armL[0].rotation.z=-.12,n.armR[0].rotation.z=.12,this.scene.add(n.root),this.showcase.push(n.root)}adapt(){if(!this.settings.autoRes||this.dynOff||this.autopilot||!this.game||this.paused||document.hidden){this.dynLow=0;return}const e=this.settings.fpsCap>0?Math.min(45,this.settings.fpsCap*.8):45;if(this.dynLow=this.fps<e?this.dynLow+1:0,!(this.dynLow<6)){if(this.dynLow=0,this.dynBefore&&this.fps<this.dynBefore*1.06)this.dyn=Math.min(1,this.dyn/.8),this.dynOff=!0;else if(this.dyn>.52)this.dynBefore=this.fps,this.dyn=Math.max(.5,this.dyn*.8);else return;this.applyRes(),this.resize()}}applyRes(){const e=this.settings;this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,e.quality>=3?2:e.quality===2?1.5:1)*e.scale*this.dyn)}applySettings(e){var n;const t=this.settings.quality!==e.quality;this.settings=e,this.dyn=1,this.dynLow=this.dynBefore=0,this.dynOff=!1,this.applyRes(),this.renderer.shadowMap.enabled=e.quality>0&&e.shadows,this.mapView.sun.castShadow=e.quality>0&&e.shadows,(n=this.audio)==null||n.setVolumes(e.vol),this.actors.colorblind=e.colorblind,t&&this.setupPost(),this.resize()}resize(){var i;const e=this.canvas.clientWidth||window.innerWidth,t=this.canvas.clientHeight||window.innerHeight;this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.vm.resize(e/t);const n=Math.min(window.devicePixelRatio||1,2);if(this.overlay.width=e*n,this.overlay.height=t*n,this.octx.setTransform(n,0,0,n,0,0),this.composer){const r=this.renderer.getDrawingBufferSize(new re);this.composer.setPixelRatio(this.renderer.getPixelRatio()),this.composer.setSize(e,t),(i=this.bloom)==null||i.setSize(r.x,r.y)}}ensureAudio(){this.audio||(this.audio=new I_(this.settings.vol),this.audio.occlude=(e,t,n)=>{const i=this.camera.position;return!this.world.los(i.x,i.y,i.z,e,t,n,!1)},this.audio.startAmbience()),this.audio.resume()}startLoop(){if(this.running)return;this.running=!0,this.last=performance.now();const e=t=>{this.raf=requestAnimationFrame(e),this.frame(t)};this.raf=requestAnimationFrame(e)}startMatch(e,t){var n;this.actors.clear();for(const i of this.showcase)i.visible=!1;if(this.game=new Ov({...e,level:t}),this.bots=e.mode==="train"?null:new r_(this.game,t),this.me=this.game.human(),this.me){this.me.skins={...this.skinMap()};for(const i of[this.me.primary,this.me.secondary])i&&(i.skin=this.me.skins[i.id]??0)}this.world=this.game.world,this.fx.world=this.world,this.menuMode=!1,this.killfeed=[],this.radio=[],this.banner=null,this.xpGain=0,this.spectate=-1,this.me&&(this.yaw=this.me.yaw,this.pitch=0,this.vm.setLook(this.game.side(this.me),this.profile.glove,this.profile.knife)),this.ensureAudio(),(n=this.audio)==null||n.playMusic(""),this.paused=!1}enableAutopilot(){!this.me||!this.bots||(this.autopilot=!0,this.me.bot=!0,this.bots.addBrain(this.me))}toMenu(){var e;this.game=null,this.bots=null,this.me=null,this.menuMode=!0,this.actors.clear();for(const t of this.showcase)t.visible=!0;(e=this.audio)==null||e.playMusic("menu"),document.pointerLockElement&&document.exitPointerLock()}destroy(){var e,t;cancelAnimationFrame(this.raf),this.running=!1,this.unbind(),(e=this.audio)==null||e.close(),this.renderer.dispose(),(t=this.composer)==null||t.dispose()}skinMap(){const e={};for(const[t,n]of Object.entries(this.profile.equipped))e[t]=n;return e}refreshProfile(){this.profile=gi(),this.me&&(this.me.skins=this.skinMap())}on(e,t,n,i){e.addEventListener(t,n,i),this.handlers.push([e,t,n])}unbind(){for(const[e,t,n]of this.handlers)e.removeEventListener(t,n);this.handlers=[]}locked(){return document.pointerLockElement===this.canvas}lock(){if(this.menuMode||this.uiOpen)return;const e=this.canvas;try{const t=e.requestPointerLock({unadjustedMovement:!0});t&&"catch"in t&&t.catch(()=>{try{this.canvas.requestPointerLock()}catch{}})}catch{try{this.canvas.requestPointerLock()}catch{}}}act(e){const t=this.settings.keys;return Object.keys(t).find(n=>t[n]===e)}bindInput(){this.on(window,"resize",()=>this.resize()),this.on(document,"pointerlockchange",()=>this.onLockChange(this.locked())),this.on(document,"mousemove",(e=>{var a;if(!this.locked()||this.paused)return;const t=(a=this.me)==null?void 0:a.gun(),n=!!(t&&Le[t.id].scope&&this.mouse[1]),i=n?(Le[t.id].scope??90)/this.settings.fov:1,r=this.settings.sens*.0011*i;this.yaw-=e.movementX*r,this.pitch-=e.movementY*r*(this.settings.invertY?-1:1),this.pitch=Math.max(-1.5,Math.min(1.5,this.pitch)),this.mdx+=e.movementX,this.mdy+=e.movementY})),this.on(this.canvas,"mousedown",(e=>{if(this.ensureAudio(),!this.locked()){this.lock();return}e.button===0&&(this.mouse[0]=!0),e.button===2&&(this.mouse[1]=!0),this.me&&!this.me.alive&&e.button===0&&this.nextSpectate()})),this.on(window,"mouseup",(e=>{e.button===0&&(this.mouse[0]=!1),e.button===2&&(this.mouse[1]=!1)})),this.on(this.canvas,"contextmenu",e=>e.preventDefault()),this.on(this.canvas,"wheel",(e=>{if(!this.locked()||!this.me)return;const t=[1,2,3,4].filter(i=>i===1?!!this.me.primary:i===2?!!this.me.secondary:i===4?this.me.nades.length>0:!0),n=t.indexOf(this.me.slot);this.pendingSlot=t[(n+(e.deltaY>0?1:t.length-1))%t.length]??2}),{passive:!0}),this.on(window,"keydown",(e=>{if(this.menuMode)return;const t=this.act(e.code);if((e.code==="Tab"||e.code==="Space"||this.locked()&&t)&&e.preventDefault(),!e.repeat){if(t==="buy"){this.onAction("buy");return}if(t==="score"){this.onAction("score");return}if(!this.uiOpen&&(this.keys.add(e.code),!!this.me)){if(t==="s1"&&(this.pendingSlot=1),t==="s2"&&(this.pendingSlot=2),t==="s3"&&(this.pendingSlot=3),t==="s5"&&(this.pendingSlot=5),t==="s4"&&this.me.nades.length){const n=[...new Set(this.me.nades)];this.nadeIdx=this.me.slot===4?(n.indexOf(this.me.nade??n[0])+1)%n.length:0,this.pendingSlot=4,this.me.input.nade=n[this.nadeIdx]}t==="last"&&(this.pendingSlot=this.lastSlot),t==="jump"&&!this.me.alive&&this.nextSpectate()}}})),this.on(window,"keyup",(e=>{this.keys.delete(e.code),this.act(e.code)==="score"&&this.onAction("scoreUp")})),this.on(window,"blur",()=>{this.keys.clear(),this.mouse=[!1,!1]})}held(e){return this.keys.has(this.settings.keys[e])}buildInput(){const e=this.me,t=cr(),n=this.uiOpen||this.paused;return t.yaw=this.yaw,t.pitch=this.pitch,t.nade=e.input.nade,n||(t.fwd=(this.held("fwd")?1:0)-(this.held("back")?1:0)-this.touch.my,t.right=(this.held("right")?1:0)-(this.held("left")?1:0)+this.touch.mx,t.fwd=Math.max(-1,Math.min(1,t.fwd)),t.right=Math.max(-1,Math.min(1,t.right)),t.jump=this.held("jump")||this.touch.jump,t.crouch=this.held("crouch")||this.touch.crouch,t.walk=this.held("walk"),t.fire=this.mouse[0]||this.touch.fire,t.alt=this.mouse[1]||this.touch.alt,t.reload=this.held("reload")||this.touch.reload,t.use=this.held("use")||this.touch.use,t.drop=this.held("drop"),t.inspect=this.held("inspect")),this.pendingSlot&&(this.pendingSlot!==e.slot&&(this.lastSlot=e.slot),t.slot=this.pendingSlot,this.pendingSlot=0),t}nextSpectate(){const e=this.game;if(!e||!this.me)return;const t=e.players.filter(i=>i.alive&&!i.dummy&&(e.cfg.mode==="dm"?i!==this.me:i.squad===this.me.squad));if(!t.length){this.spectate=-1;return}const n=t.findIndex(i=>i.id===this.spectate);this.spectate=t[(n+1)%t.length].id}frame(e){var r,a,o,c,l,u,d;let t=Math.min(.1,(e-this.last)/1e3);if(this.settings.fpsCap>0&&t<1/this.settings.fpsCap-.002)return;this.last=e,this.fpsAcc+=t,this.fpsN++,this.fpsAcc>.5&&(this.fps=Math.round(this.fpsN/this.fpsAcc),this.fpsAcc=0,this.fpsN=0,this.adapt());const n=this.game;if(this.frameT+=t,n&&!this.paused){this.acc+=t*this.timeScale;let h=0;for(;this.acc>=Gt.tick&&h++<12*Math.max(1,this.timeScale);){this.me&&!this.autopilot&&(this.me.input=this.buildInput(),this.noclip&&this.noclipMove(this.me));const f=(r=this.me)==null?void 0:r.alive;(a=this.bots)==null||a.update(),n.step(),(o=this.me)!=null&&o.alive&&!f&&(this.yaw=this.me.yaw,this.pitch=0),this.autopilot&&this.me&&(this.yaw=this.me.yaw,this.pitch=this.me.pitch),this.acc-=Gt.tick,this.handleEvents(n)}this.acc>Gt.tick*4&&(this.acc=0)}const i=n?Math.min(1,this.acc/Gt.tick):0;if(this.updateCamera(t,i),n&&(this.actors.update(n,i,t,((c=this.viewer())==null?void 0:c.id)===((l=this.me)==null?void 0:l.id)&&((u=this.me)!=null&&u.alive)?this.me.id:-1,this.frameT),this.updateSpotted(n)),this.mapView.update(this.frameT,n?n.floodLevel:-9),this.fx.update(t,n,n?n.time:this.frameT,this.camera.position),fd(this.frameT),this.me&&n){const h=this.isScoped();this.vm.update(this.me,n,t,this.mdx,this.mdy,this.settings.bob,h||this.spectating())}else this.vm.root.visible=!1;if(this.mdx=0,this.mdy=0,this.render(),this.drawOverlay(),this.audio&&n){const h=this.camera.position;this.audio.setListener(h.x,h.y,h.z,this.camera.rotation.y);const f=this.world.zoneName(h.x,h.z);this.audio.indoor=/halle|haus|Unterf/i.test(f)?.7:.25,this.ambientSounds(n)}for(const h of this.sounds)n&&n.time>=h.at&&((d=this.audio)==null||d.play(h.key,{vol:.8}),h.at=1/0);this.sounds=this.sounds.filter(h=>h.at!==1/0)}ambientSounds(e){if(!this.audio)return;const t=this.camera.position;this.frameT>this.gullT&&(this.gullT=this.frameT+6+Math.random()*10,this.audio.play("gull",{x:t.x+(Math.random()-.5)*40,y:12,z:t.z+(Math.random()-.5)*40,vol:.6,range:90,noOcclude:!0,verb:.2})),this.frameT>this.dripT&&(this.dripT=this.frameT+.6+Math.random()*2,this.audio.indoor>.5&&this.audio.play("drip",{x:t.x+(Math.random()-.5)*8,y:3,z:t.z+(Math.random()-.5)*8,vol:.5,range:15,verb:.6}));const n=e.phase==="live"?e.phaseEnd-e.time:e.phase==="planted"?e.res.fuseEnd-e.time:99;this.audio.playMusic(n<10&&e.cfg.mode!=="dm"&&e.cfg.mode!=="train"?"tense":"")}noclipMove(e){const t=e.input,n=12*Gt.tick,i=Math.cos(this.pitch);e.x+=(-Math.sin(this.yaw)*i*t.fwd+Math.cos(this.yaw)*t.right)*n,e.z+=(-Math.cos(this.yaw)*i*t.fwd-Math.sin(this.yaw)*t.right)*n,e.y+=Math.sin(this.pitch)*t.fwd*n+(t.jump?n:0)-(t.crouch?n:0),e.vx=e.vz=e.vy=0,t.fwd=0,t.right=0,t.jump=!1}isScoped(){var t,n;const e=(t=this.me)==null?void 0:t.gun();return!!((n=this.me)!=null&&n.alive&&e&&Le[e.id].scope&&this.me.input.alt&&!this.me.reloading&&this.me.slot===1)}spectating(){return!!this.me&&!this.me.alive&&this.spectate>=0}viewer(){if(!this.me)return null;if(this.me.alive||!this.game)return this.me;const e=this.game.byId(this.spectate);return!e||!e.alive?(this.nextSpectate(),this.game.byId(this.spectate)??this.me):e}updateCamera(e,t){const n=this.camera;if(this.menuMode||!this.game||!this.me){const E=this.frameT*.06;n.position.set(7.4+Math.sin(E)*1.1,1.72+Math.sin(E*1.7)*.06,41.4+Math.cos(E)*.3),n.lookAt(9.4+Math.sin(E*.7)*.3,1.2,46.4);const w=n.aspect<1?62:46;n.fov!==w&&(n.fov=w,n.updateProjectionMatrix());return}const i=this.viewer(),r=(E,w)=>E+(w-E)*t,a=r(i.px,i.x),o=r(i.py,i.y),c=r(i.pz,i.z),l=o+(i.eye-i.y);this.shake=Math.max(0,this.shake-e*2.2);const u=this.shake*this.shake*.06;if(i===this.me&&this.me.alive){n.position.set(a+(Math.random()-.5)*u,l+(Math.random()-.5)*u,c+(Math.random()-.5)*u),n.rotation.set(this.pitch+this.me.punchP*di*.9,this.yaw-this.me.punchY*di*.9,0);const E=this.me.gun(),w=this.isScoped()&&E?Le[E.id].scope:this.settings.fov,v=2*Math.atan(Math.tan(w*di/2)/Math.max(1,n.aspect))/di,S=Math.max(30,Math.min(100,v*(n.aspect<1?1.25:1)));Math.abs(n.fov-S)>.01&&(n.fov+=(S-n.fov)*Math.min(1,e*18),Math.abs(n.fov-S)<.2&&(n.fov=S),n.updateProjectionMatrix()),this.vm.camera.fov=56;return}if(!this.me.alive&&i===this.me){n.position.set(a+1.6,o+2.6,c+1.6),n.lookAt(a,o+.4,c);return}const d=i.yaw,h=i.pitch*.6,f=2.4,p=Math.cos(h),g=Math.sin(d)*p*f,m=Math.cos(d)*p*f,x=-Math.sin(h)*f+.45,_=this.world.trace(a,l,c,g/f,x/f,m/f,f+.3),y=Math.max(.2,Math.min(1,(_.dist-.3)/f));n.position.set(a+g*y,l+x*y,c+m*y),n.rotation.set(h*.9,d,0);const M=2*Math.atan(Math.tan(this.settings.fov*di/2)/Math.max(1,n.aspect))/di;Math.abs(n.fov-M)>.1&&(n.fov=M,n.updateProjectionMatrix())}render(){const e=this.renderer;e.autoClear=!0,this.composer?this.composer.render():e.render(this.scene,this.camera),this.vm.root.visible&&(e.autoClear=!1,e.clearDepth(),e.render(this.vm.scene,this.vm.camera),e.autoClear=!0)}updateSpotted(e){if(!(!this.me||e.time-this.lastSpot<.15)){this.lastSpot=e.time;for(const t of e.players)!t.alive||!e.enemies(this.me,t)||e.players.some(n=>n.alive&&!e.enemies(this.me,n)&&!n.dummy&&e.canSee(n,t,.2))&&this.spotted.set(t.id,e.time)}}handleEvents(e){const t=this.me,n=this.audio,i=this.camera.position;for(const r of e.events)this.onEvent(r,e,t,n,i);e.events.length=0}onEvent(e,t,n,i,r){var c;const a=l=>n!==null&&l===n.id,o=l=>{const u=t.byId(l);return!!(n&&u&&t.enemies(n,u))};switch(e.t){case"shot":{if(e.id===-1){this.fx.impact(e.ex,e.ey,e.ez,e.nx,e.ny,e.nz,e.mat??"concrete");break}const l=t.byId(e.id);if(!l)break;const u=a(e.id)&&n.alive&&this.viewer()===n;let d,h,f;if(u){const p=new k(.13,-.11,-.7).applyEuler(this.camera.rotation);d=r.x+p.x,h=r.y+p.y,f=r.z+p.z,(Le[e.w].pellets===1||Math.random()<.5)&&this.vm.onFire(l,e.w),i==null||i.shot(e.w,e.x,e.y,e.z,!0);const g=new k(.18,-.12,-.35).applyEuler(this.camera.rotation),m=new k(1,0,0).applyEuler(this.camera.rotation);Le[e.w].kind!=="shotgun"&&Le[e.w].kind!=="knife"&&this.fx.shell(r.x+g.x,r.y+g.y,r.z+g.z,m.x,m.z)}else{const p=-Math.sin(l.yaw),g=-Math.cos(l.yaw);d=l.x+p*.75+Math.cos(l.yaw)*.18,h=l.eye-.18,f=l.z+g*.75-Math.sin(l.yaw)*.18,e.silent||this.fx.muzzle(d,h,f,Le[e.w].kind==="sniper"?1.6:1),i==null||i.shot(e.w,e.x,e.y,e.z,!1)}Le[e.w].kind!=="knife"&&(Math.random()<.55||!u)&&this.fx.tracer(d,h,f,e.ex,e.ey,e.ez),e.mat&&(this.fx.impact(e.ex,e.ey,e.ez,e.nx,e.ny,e.nz,e.mat),Math.random()<.6&&(i==null||i.play(`imp:${e.mat}`,{x:e.ex,y:e.ey,z:e.ez,vol:.7,range:25}))),this.showHits&&this.markHit(e.ex,e.ey,e.ez);break}case"hit":{if(a(e.attacker)&&(this.hitT=t.time,this.hitHead=e.zone==="head",this.hitKill=e.killed,i==null||i.play(e.zone==="head"?"head":"hit",{vol:e.zone==="head"?.8:.5})),a(e.victim)){const l=t.byId(e.attacker);l&&this.dmgDirs.push({a:Math.atan2(-(l.x-n.x),-(l.z-n.z)),t:t.time}),i==null||i.play("hurt",{vol:.6}),this.shake=Math.min(1,this.shake+.35)}this.actors.onHit(e.victim);break}case"kill":{const l=t.byId(e.killer),u=t.byId(e.victim);this.killfeed.unshift({t:t.time,killer:l?l.name:"",kTeam:l?t.side(l):-1,victim:u.name,vTeam:t.side(u),w:e.w,head:e.head,wall:e.wall,me:a(e.killer)||a(e.victim)}),this.killfeed=this.killfeed.slice(0,6),a(e.killer)&&e.killer!==e.victim&&(i==null||i.play("kill",{vol:.5}),this.xpGain+=20),l?this.actors.onKill(e.victim,l.x,l.z):this.actors.onKill(e.victim,u.x+1,u.z),a(e.victim)&&(this.spectate=-1,setTimeout(()=>this.nextSpectate(),2200));break}case"step":{a(e.id)?i==null||i.step(e.mat,e.x,e.y,e.z,!0,!1):i==null||i.step(e.mat,e.x,e.y+.1,e.z,!1,o(e.id)),e.mat==="water"&&this.fx.burst(e.x,e.y+.4,e.z,3,"water",1,.25,.5,1.5);break}case"jump":a(e.id)&&(i==null||i.play("jump",{vol:.4}));break;case"land":if(a(e.id))this.vm.onLand(e.hard??0),(e.hard??0)>.8&&(i==null||i.play("jump",{vol:.6,rate:.8}));else if((e.hard??0)>1.2){const l=t.byId(e.id);l&&(i==null||i.play("jump",{x:l.x,y:l.y,z:l.z,vol:1.2,range:18}))}break;case"reload":{const l=t.byId(e.id);if(!l||!e.w)break;const u=Le[e.w],d=(((c=l.gun())==null?void 0:c.ammo)??1)===0;a(e.id)?u.shellReload?this.sounds.push({at:t.time+u.reload*.8,key:"magin"}):(this.sounds.push({at:t.time+u.reload*.25,key:"magout"},{at:t.time+u.reload*u.reloadAt,key:"magin"}),d&&this.sounds.push({at:t.time+u.reload*.9,key:"bolt"})):i==null||i.play("magout",{x:l.x,y:l.eye,z:l.z,vol:1.2,range:10});break}case"draw":a(e.id)&&(i==null||i.play("draw",{vol:.5}));break;case"empty":a(e.id)&&(i==null||i.play("empty",{vol:.7}));break;case"knife":{const l=t.byId(e.id);a(e.id)?(this.vm.onKnife(!!e.hard),i==null||i.play("swish",{vol:.6})):l&&(i==null||i.play("swish",{x:l.x,y:l.eye,z:l.z,range:12}));break}case"throw":{const l=t.byId(e.id);a(e.id)?(this.vm.onThrow(),i==null||i.play("throw",{vol:.6})):l&&(i==null||i.play("throw",{x:l.x,y:l.eye,z:l.z,range:15}));break}case"bounce":i==null||i.play("bounce",{x:e.x,y:e.y,z:e.z,vol:.8,range:22});break;case"pop":{if(i==null||i.nade(e.kind,e.x,e.y,e.z),e.kind==="spreng"){this.fx.boom(e.x,e.y,e.z,!1);const l=Math.hypot(r.x-e.x,r.z-e.z);this.shake=Math.min(1,this.shake+Math.max(0,1-l/18))}else e.kind==="blitz"?(this.fx.spark(e.x,e.y+.2,e.z,30,6),this.fx.boom(e.x,e.y,e.z,!1)):e.kind==="nebel"?this.fx.burst(e.x,e.y+.3,e.z,18,"smoke",2,1.4,1.6,.6):e.kind==="brand"&&(this.fx.burst(e.x,e.y+.3,e.z,14,"metal",2.5,.5,.6,.8),i==null||i.play("fire",{x:e.x,y:e.y,z:e.z,vol:1.2,range:25}));break}case"flash":a(e.id)&&(i==null||i.play("ring",{vol:.5*e.power}));break;case"plantStart":if(o(e.id)===!1||!n)break;break;case"plant":{i==null||i.play("beep",{vol:.8}),this.banner={t:t.time,title:this.L(`Resonator angebracht – ${e.site}`,`Resonator planted – ${e.site}`),sub:this.L("40 Sekunden bis zur Überlastung","40 seconds until overload"),tone:"info"},n&&!a(e.id)&&(this.xpGain+=0),a(e.id)&&(this.xpGain+=25);break}case"defused":{i==null||i.play("defuse",{vol:.8}),a(e.id)&&(this.xpGain+=25);break}case"boom":{this.fx.boom(e.x,e.y,e.z,!0),i==null||i.play("boom",{x:e.x,y:e.y,z:e.z,vol:3,range:200,noOcclude:!0,verb:.8}),this.shake=1;break}case"beep":{i==null||i.play("beep",{x:e.x,y:e.y+.3,z:e.z,vol:1.6,range:35,noOcclude:!0}),this.actors.beep();break}case"round":{const l=n?e.winner===n.squad:e.side===0,u={elim:this.L("Alle Gegner ausgeschaltet","All enemies eliminated"),time:this.L("Zeit abgelaufen","Time ran out"),boom:this.L("Resonator ausgelöst","Resonator triggered"),defuse:this.L("Resonator abgeschaltet","Resonator shut down")}[e.reason],d=t.byId(e.mvp);this.banner={t:t.time,title:e.side===0?this.L("Deichwacht gewinnt die Runde","Dyke Watch wins the round"):this.L("Brandung gewinnt die Runde","Breakers win the round"),sub:`${u}${d?` · ${this.L("Wichtigster Spieler","MVP")}: ${d.name}`:""}`,tone:l?"win":"loss"},i==null||i.sting(l?"win":"loss"),l&&(this.xpGain+=30);break}case"phase":e.phase==="buy"&&this.me&&(this.yaw=this.me.yaw,this.pitch=0),e.phase==="live"&&t.cfg.mode!=="dm"&&t.cfg.mode!=="train"&&(i==null||i.sting("start"),this.banner=null),e.phase==="buy"&&(this.banner={t:t.time,title:this.L(`Runde ${t.round}`,`Round ${t.round}`),sub:n?t.side(n)===0?this.L("Deichwacht · Verteidigt die Pumpstationen","Dyke Watch · Defend the pump stations"):this.L("Brandung · Bringt den Resonator an A oder B an","Breakers · Plant the resonator at A or B"):"",tone:"info"});break;case"half":this.radio.unshift({t:t.time,who:"",text:this.L("Seitenwechsel!","Switching sides!"),team:!1}),n&&this.vm.setLook(t.side(n),this.profile.glove,this.profile.knife);break;case"overtime":this.radio.unshift({t:t.time,who:"",text:this.L("Verlängerung! Jeder startet mit 10 000.","Overtime! Everyone starts with 10,000."),team:!1});break;case"matchEnd":{this.xpGain+=150,n&&t.score[n.squad]>t.score[1-n.squad]&&(this.xpGain+=150),this.commitXp(),document.pointerLockElement&&document.exitPointerLock(),setTimeout(()=>this.onMatchEnd(),1500);break}case"radio":{const l=t.byId(e.id);if(!l||n&&(t.cfg.mode==="dm"||l.squad!==n.squad)&&e.text.indexOf("Gegner")<0&&!/ausgeschaltet|abgeschaltet|ausgelöst|hält/.test(e.text))break;this.radio.unshift({t:t.time,who:l.name,text:this.L(e.text,e.en),team:!0}),this.radio=this.radio.slice(0,5);break}case"buy":a(e.id)&&(i==null||i.play("buy",{vol:.5}));break;case"decoy":i==null||i.shot(e.w,e.x,e.y,e.z,!1);break;case"pickup":a(e.id)&&(i==null||i.play("draw",{vol:.6}));break}}L(e,t){return this.settings.lang==="en"?t:e}commitXp(){this.xpGain>0&&(this.profile=gi(),this.profile.xp+=this.xpGain,md(this.profile),this.xpGain=0)}markHit(e,t,n){const i=new Se(new Gn(.04,6,4),new Li({color:16724016}));i.position.set(e,t,n),this.scene.add(i),this.hitMarks.push(i),this.hitMarks.length>80&&this.scene.remove(this.hitMarks.shift())}command(e){const[t,...n]=e.trim().split(/\s+/),i=this.game,r=this.me;if(!i||!r)return"Kein Spiel aktiv.";switch(t){case"money":return r.money=Math.min(16e3,Number(n[0]??16e3)),`Geld: ${r.money}`;case"noclip":return this.noclip=!this.noclip,`noclip ${this.noclip?"an":"aus"}`;case"give":{const a=n[0];if(!(a in Le))return`Unbekannt. Waffen: ${Object.keys(Le).join(", ")}`;const o=i.newGun(a,r);return Le[a].slot==="primary"?r.primary=o:r.secondary=o,`${Le[a].name} erhalten`}case"bot_add":{const a=i.addBot(n[0]==="dw"?0:1);return a&&this.bots&&this.bots.addBrain(a),a?`${a.name} hinzugefügt`:"Kein Platz"}case"bot_kick":{const a=i.kickBot();return a&&this.bots&&this.bots.brains.delete(a.id),a?`${a.name} entfernt`:"Kein Bot"}case"round_restart":return i.restartRound(),"Runde neu gestartet";case"show_hits":if(this.showHits=!this.showHits,!this.showHits){for(const a of this.hitMarks)this.scene.remove(a);this.hitMarks=[]}return`show_hits ${this.showHits?"an":"aus"}`;case"show_nav":return this.toggleNav(),`show_nav ${this.showNav?"an":"aus"}`;case"timescale":return this.timeScale=Math.max(.1,Math.min(20,Number(n[0]??1))),`Zeitraffer ×${this.timeScale}`;default:return"Befehle: bot_add [dw|br], bot_kick, money <n>, noclip, give <waffe>, round_restart, show_nav, show_hits, timescale <x>"}}toggleNav(){if(this.showNav=!this.showNav,this.navMesh&&(this.scene.remove(this.navMesh),this.navMesh=null),!this.showNav)return;const e=this.world,t=[];for(let i=0;i<e.d;i++)for(let r=0;r<e.w;r++)e.walkable(r,i)&&t.push(r+.5,e.m.cells[i*e.w+r].top+.05,i+.5);const n=new Tt;if(n.setAttribute("position",new rt(t,3)),this.navMesh=new Xs(n,new Gl({color:4259728,size:.25})),this.scene.add(this.navMesh),this.me){const i=od(e,this.me.x,this.me.z,63.5,24.5);if(i){const r=new Tt().setFromPoints(i.map(a=>new k(a.x,.3,a.z)));this.navMesh.add(new Bf(r,new Cu({color:16764992})))}}}drawOverlay(){const e=this.octx,t=this.overlay.width/Math.min(window.devicePixelRatio||1,2),n=this.overlay.height/Math.min(window.devicePixelRatio||1,2);e.clearRect(0,0,t,n);const i=this.game,r=this.me;if(!i||!r||this.menuMode)return;const a=t/2,o=n/2,c=this.viewer(),l=this.fx.smokeAt(i,this.camera.position.x,this.camera.position.y,this.camera.position.z);if(l>0&&(e.fillStyle=`rgba(200,204,206,${Math.min(.97,l)})`,e.fillRect(0,0,t,n)),this.isScoped()){const h=Math.min(t,n)*.46;e.fillStyle="#050607",e.beginPath(),e.rect(0,0,t,n),e.arc(a,o,h,0,Math.PI*2,!0),e.fill(),e.strokeStyle="rgba(0,0,0,0.9)",e.lineWidth=1.5,e.beginPath(),e.moveTo(a-h,o),e.lineTo(a+h,o),e.moveTo(a,o-h),e.lineTo(a,o+h),e.stroke(),e.fillStyle="rgba(242,194,48,0.9)";for(let f=1;f<6;f++)e.fillRect(a-4,o+f*h*.09,8,1.5)}else r.alive&&c===r&&r.slot!==4&&r.slot!==5&&this.drawCrosshair(e,a,o,r);const u=i.time-this.hitT;if(u<.25&&r.alive){const h=1-u/.25,f=6+(this.hitKill?4:0);e.strokeStyle=this.hitKill?`rgba(255,70,60,${h})`:this.hitHead?`rgba(255,214,90,${h})`:`rgba(255,255,255,${h})`,e.lineWidth=2,e.beginPath();for(const[p,g]of[[-1,-1],[1,-1],[-1,1],[1,1]])e.moveTo(a+p*5,o+g*5),e.lineTo(a+p*(5+f),o+g*(5+f));e.stroke()}this.dmgDirs=this.dmgDirs.filter(h=>i.time-h.t<1.4);for(const h of this.dmgDirs){const f=h.a-this.yaw,p=1-(i.time-h.t)/1.4;e.strokeStyle=`rgba(230,60,40,${p*.85})`,e.lineWidth=6,e.beginPath(),e.arc(a,o,Math.min(t,n)*.18,-Math.PI/2-f-.28,-Math.PI/2-f+.28),e.stroke()}const d=new k;for(const h of i.players){if(!h.alive||h===c||h.dummy||i.enemies(r,h)||(d.set(h.x,h.y+h.height+.35,h.z).project(this.camera),d.z>1||Math.abs(d.x)>1||Math.abs(d.y)>1))continue;const f=(d.x*.5+.5)*t,p=(-d.y*.5+.5)*n,g=i.side(h)===0?"#3fd0dc":"#ff8a5c";e.fillStyle=g,e.beginPath(),e.moveTo(f-5,p-6),e.lineTo(f+5,p-6),e.lineTo(f,p),e.fill(),e.font="600 11px system-ui, sans-serif",e.textAlign="center",e.fillStyle="rgba(230,240,240,0.85)",e.fillText(h.name,f,p-9)}if(i.res.state==="planted"&&(d.set(i.res.x,i.res.y+.6,i.res.z).project(this.camera),d.z<1)){const h=(d.x*.5+.5)*t,f=(-d.y*.5+.5)*n;Math.abs(d.x)<1&&Math.abs(d.y)<1&&(e.strokeStyle="#5fd6ff",e.lineWidth=2,e.beginPath(),e.arc(h,f,9+Math.sin(i.time*8)*2,0,Math.PI*2),e.stroke())}if(i.cfg.mode==="train"&&r.slot===4&&r.alive){const h=r.input.fire&&r.input.alt?.62:r.input.alt?.33:1,f=i.predictThrow(r,h);e.strokeStyle="rgba(242,194,48,0.85)",e.lineWidth=2,e.setLineDash([6,5]),e.beginPath();let p=!1;for(const[g,m,x]of f){if(d.set(g,m,x).project(this.camera),d.z>1){p=!1;continue}const _=(d.x*.5+.5)*t,y=(-d.y*.5+.5)*n;p?e.lineTo(_,y):(e.moveTo(_,y),p=!0)}e.stroke(),e.setLineDash([])}if(this.drawMinimap(e,t,n,i,r),r.alive&&i.time<r.flashEnd){const h=(r.flashEnd-i.time)/Math.max(.01,r.flashEnd-r.flashStart),f=Math.min(1,h*1.6)*Math.min(1,r.flashPower*1.3);e.fillStyle=`rgba(255,255,250,${f})`,e.fillRect(0,0,t,n)}}drawCrosshair(e,t,n,i){const r=this.settings.crosshair,a=i.gun();if(!a)return;const o=this.settings.crosshair.dynamic?Math.min(40,this.game.inaccuracy(i)*3.2):0,c=r.gap+o,l=r.size,u=r.thick;e.globalAlpha=r.alpha;const d=(h,f,p,g)=>{r.outline&&(e.fillStyle="rgba(0,0,0,0.85)",e.fillRect(h-1,f-1,p+2,g+2)),e.fillStyle=r.color,e.fillRect(h,f,p,g)};if(Le[a.id].kind!=="knife"&&(d(t-c-l,n-u/2,l,u),d(t+c,n-u/2,l,u),d(t-u/2,n-c-l,u,l),d(t-u/2,n+c,u,l)),(r.dot||Le[a.id].kind==="knife")&&d(t-u/2,n-u/2,u,u),this.settings.showSpread){const h=Math.tan(this.game.inaccuracy(i)*di)/Math.tan(this.camera.fov*di/2)*(this.overlay.clientHeight/2);e.strokeStyle="rgba(255,255,255,0.35)",e.lineWidth=1,e.beginPath(),e.arc(t,n,h,0,Math.PI*2),e.stroke()}e.globalAlpha=1}drawMinimap(e,t,n,i,r){const a=t<600?96:Math.min(210,Math.max(120,Math.min(t,n)*.24)),o=14,c=14,l=this.viewer(),u=2.6,d=this.mapView.minimap;e.save(),e.beginPath(),e.arc(o+a/2,c+a/2,a/2,0,Math.PI*2),e.fillStyle="rgba(6,22,26,0.78)",e.fill(),e.clip(),e.translate(o+a/2,c+a/2),e.rotate(this.yaw),e.scale(u/3*1,u/3*1);const h=(r.alive?r.x:l.x)*3,f=(r.alive?r.z:l.z)*3;e.drawImage(d,-h,-f);const p=(g,m,x,_,y=!1)=>{e.beginPath(),e.arc(g*3-h,m*3-f,_,0,Math.PI*2),e.fillStyle=x,e.fill(),y&&(e.strokeStyle="#fff",e.lineWidth=2,e.stroke())};for(const g of i.players){if(!g.alive||g.dummy&&i.cfg.mode!=="train")continue;const m=!i.enemies(r,g),x=(this.spotted.get(g.id)??-9)>i.time-.6;g!==r&&(!m&&!x||p(g.x,g.z,m?i.side(g)===0?"#3fd0dc":"#ff8a5c":this.settings.colorblind?"#ffffff":"#ff3b30",6,!m))}(i.res.state==="planted"||i.res.state==="dropped"||i.res.state==="carried"&&i.side(r)===1)&&p(i.res.x,i.res.z,"#5fd6ff",5,!0),e.restore(),e.save(),e.translate(o+a/2,c+a/2),e.fillStyle="#f2c230",e.beginPath(),e.moveTo(0,-9),e.lineTo(6,6),e.lineTo(0,3),e.lineTo(-6,6),e.closePath(),e.fill(),e.restore(),e.strokeStyle="rgba(242,194,48,0.55)",e.lineWidth=2,e.beginPath(),e.arc(o+a/2,c+a/2,a/2,0,Math.PI*2),e.stroke(),e.strokeStyle="rgba(242,194,48,0.35)",e.lineWidth=1;for(let g=0;g<36;g++){const m=g*Math.PI/18+this.yaw,x=a/2-(g%9===0?9:4);e.beginPath(),e.moveTo(o+a/2+Math.sin(m)*x,c+a/2-Math.cos(m)*x),e.lineTo(o+a/2+Math.sin(m)*(a/2),c+a/2-Math.cos(m)*(a/2)),e.stroke()}}hud(){const e=this.game,t=this.me;if(!e||!t)return null;const n=this.viewer(),i=n.gun(),r=i?Le[i.id]:null,a=e.phase==="buy"||e.phase==="live"?e.phaseEnd-e.time:e.phase==="planted"?e.res.fuseEnd-e.time:e.phase==="end"?e.phaseEnd-e.time:0,o=e.world.m.floodTop,c=e.floodLevel<-2?0:Math.max(0,Math.min(1,(e.floodLevel-(o-.5))/.5)),l=e.side(t);return{mode:e.cfg.mode,phase:e.phase,left:Math.max(0,a),round:e.round,score:[e.score[t.squad],e.score[1-t.squad]],mySide:l,aliveMine:e.players.filter(u=>u.alive&&u.squad===t.squad&&!u.dummy).length,aliveEnemy:e.players.filter(u=>u.alive&&u.squad!==t.squad&&!u.dummy).length,hp:Math.max(0,Math.round(n.hp)),armor:Math.round(n.armor),helmet:n.helmet,kit:n.kit,money:t.money,name:n.name,spectating:n!==t,alive:t.alive,weapon:r?r.name:n.slot===4?n.nade?Et[n.nade].name:"":n.slot===5?"Resonator":"",kind:(r==null?void 0:r.kind)??"",ammo:i&&r&&r.mag?i.ammo:-1,reserve:i&&r&&r.mag?i.reserve:-1,mag:(r==null?void 0:r.mag)??0,reloading:n.reloading,slot:n.slot,primary:n.primary?Le[n.primary.id].name:"",secondary:n.secondary?Le[n.secondary.id].name:"",nades:[...n.nades],resonator:n.resonator,zone:e.world.zoneName(n.x,n.z,this.settings.lang==="en"),flood:c,res:e.res.state,resSite:e.res.site,plant:t.planting>0?Math.min(1,(e.time-t.planting)/Gt.plant):0,defuse:t.defusing>0?Math.min(1,(e.time-t.defusing)/(t.kit?Gt.defuseKit:Gt.defuse)):0,inSite:!!e.world.site(t.x,t.z),canBuy:e.canBuy(t),killfeed:this.killfeed.filter(u=>e.time-u.t<7),radio:this.radio.filter(u=>e.time-u.t<6),banner:this.banner&&e.time-this.banner.t<(e.phase==="end"||e.phase==="buy"?6:3.5)?this.banner:null,fps:this.fps,time:e.time,xp:this.profile.xp+this.xpGain,dmLimit:e.dmLimit,nearDrop:e.drops.some(u=>!u.res&&Math.hypot(u.x-t.x,u.z-t.z)<1.2)}}}let pi=null;const ws=s=>pi==null?void 0:pi[s];function xd(){if(pi)return pi;pi={};const s=256,e=96;try{const t=new Kl({antialias:!0,alpha:!0,preserveDrawingBuffer:!0});t.setSize(s,e,!1),t.setPixelRatio(1),t.toneMapping=Es,t.toneMappingExposure=1.5,t.setClearColor(0,0);const n=new vs,i=new ki(t),r=i.fromScene(new id,.04);n.environment=r.texture;const a=new Ss(16777215,2.5);a.position.set(-3,4,1),n.add(a);const o=new Ia(-1,1,1,-1,.1,20);for(const c of[...Object.keys(Le),...Object.keys(Et)]){const l=c in Le?Fa(c):Aa(c);n.add(l);const u=new si().setFromObject(l),d=u.getCenter(new k),h=u.getSize(new k),f=Math.max(h.y/2,h.z/2*e/s)*1.08,p=f*s/e;o.left=-p,o.right=p,o.top=f,o.bottom=-f,o.position.set(d.x-5,d.y+.5,d.z),o.lookAt(d),o.updateProjectionMatrix(),t.render(n,o),pi[c]=t.domElement.toDataURL("image/png"),n.remove(l)}r.dispose(),i.dispose(),t.dispose(),t.forceContextLoss()}catch{}return pi}const tu={fwd:["Vorwärts","Forward"],back:["Rückwärts","Back"],left:["Links","Left"],right:["Rechts","Right"],jump:["Springen","Jump"],crouch:["Ducken","Crouch"],walk:["Leise gehen","Walk"],reload:["Nachladen","Reload"],use:["Benutzen / Anbringen","Use / plant"],drop:["Waffe fallen lassen","Drop weapon"],inspect:["Betrachten","Inspect"],buy:["Kaufmenü","Buy menu"],score:["Punktetabelle","Scoreboard"],s1:["Hauptwaffe","Primary"],s2:["Pistole","Pistol"],s3:["Messer","Knife"],s4:["Bojen","Grenades"],s5:["Resonator","Resonator"],last:["Letzte Waffe","Last weapon"]},Ql={fwd:"KeyW",back:"KeyS",left:"KeyA",right:"KeyD",jump:"Space",crouch:"KeyC",walk:"ShiftLeft",reload:"KeyR",use:"KeyE",drop:"KeyG",inspect:"KeyF",buy:"KeyB",score:"Tab",s1:"Digit1",s2:"Digit2",s3:"Digit3",s4:"Digit4",s5:"Digit5",last:"KeyQ"},Ys={sens:1,fov:90,invertY:!1,keys:Ql,quality:3,scale:1,autoRes:!0,fpsCap:0,vsync:!0,shadows:!0,vol:{master:.8,sfx:.9,music:.5,amb:.6},colorblind:!1,lang:"de",crosshair:{size:7,thick:2,gap:4,dot:!1,color:"#5cf2a8",outline:!0,dynamic:!0,alpha:1},showSpread:!1,bob:1,showFps:!1},vd="nullpegel.settings.v1";function nu(){try{const s=JSON.parse(localStorage.getItem(vd)??"{}");return{...Ys,...s,keys:{...Ql,...s.keys??{}},vol:{...Ys.vol,...s.vol??{}},crosshair:{...Ys.crosshair,...s.crosshair??{}}}}catch{return{...Ys}}}function U_(s){try{localStorage.setItem(vd,JSON.stringify(s))}catch{}}const ec=s=>s.replace(/^Key/,"").replace(/^Digit/,"").replace("ShiftLeft","Umschalt").replace("ControlLeft","Strg").replace("Space","Leertaste").replace("AltLeft","Alt"),F_=["leicht","normal","schwer","experte"],z_={leicht:["Leicht","Easy"],normal:["Normal","Normal"],schwer:["Schwer","Hard"],experte:["Experte","Expert"]},k_={"Kaufphase vorbei":"Buy time is over","Andere Fraktion":"Other faction","Immer dabei":"Always carried","Nur Deichwacht":"Dyke Watch only","Schon vorhanden":"Already owned","Maximal 4 Bojen":"Max. 4 grenades","Zu wenig Geld":"Not enough money"},O_={nebel:"Smoke buoy",blitz:"Flash buoy",spreng:"Blast buoy",brand:"Fire oil",koeder:"Sound decoy"},B_=()=>typeof matchMedia<"u"&&matchMedia("(pointer: coarse)").matches,pa=s=>{const e=Math.floor(Math.sqrt(s/60))+1,t=(e-1)**2*60,n=e**2*60;return{lvl:e,k:(s-t)/(n-t),next:n-s}},iu=s=>{const e=Math.max(0,Math.ceil(s));return`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`},To=[{id:"pistol",de:"Pistolen",en:"Pistols",items:["moewe","krabbe","anker"]},{id:"smg",de:"Nahkampf",en:"Close range",items:["stint","kescher"]},{id:"rifle",de:"Gewehre",en:"Rifles",items:["lotse","brecher","dorn"]},{id:"heavy",de:"Schwer",en:"Heavy",items:["leuchtturm","walross"]},{id:"gear",de:"Ausrüstung",en:"Equipment",items:["vest","vestHelmet","kit"]},{id:"nade",de:"Bojen",en:"Grenades",items:["nebel","blitz","spreng","brand","koeder"]}];function aM(){const s=Cd(),e=Oe.useRef(null),t=Oe.useRef(null),n=Oe.useRef(null),[i,r]=Oe.useState(()=>{const W=nu();return localStorage.getItem("nullpegel.settings.v1")||(W.lang=Rd()==="en"?"en":"de"),W}),[a,o]=Oe.useState("menu"),[c,l]=Oe.useState(null),[u,d]=Oe.useState(!1),[h,f]=Oe.useState(!1),[p,g]=Oe.useState(!1),[m,x]=Oe.useState(!1),[_,y]=Oe.useState(!1),[M,E]=Oe.useState(()=>gi()),[w,v]=Oe.useState(()=>{try{return{mode:"short",side:1,level:"normal",...JSON.parse(localStorage.getItem("nullpegel.setup.v1")??"{}")}}catch{return{mode:"short",side:1,level:"normal"}}}),[S,L]=Oe.useState(0),[C]=Oe.useState(B_),[D,O]=Oe.useState(!1),I=Oe.useCallback((W,he)=>i.lang==="en"?he:W,[i.lang]),U=u||p||m||!_,P=Oe.useCallback(()=>{var he;if(!e.current||!t.current)return;(he=n.current)==null||he.destroy();try{n.current=new D_(e.current,t.current,nu())}catch(K){console.error(K),O(!0);return}const W=n.current;W.startLoop(),W.onLockChange=K=>{K?(y(!0),g(!1),W.paused=!1):W.game&&!W.menuMode&&!W.uiOpen&&W.game.phase!=="over"&&(g(!0),W.paused=!0)},W.onAction=K=>{K==="buy"&&d(be=>!be),K==="score"&&f(!0),K==="scoreUp"&&f(!1)},W.onMatchEnd=()=>{o("over"),d(!1),f(!1),E(gi())}},[]);Oe.useEffect(()=>(P(),()=>{var W;(W=n.current)==null||W.destroy(),n.current=null}),[P]),Oe.useEffect(()=>{const W=setTimeout(xd,900);return()=>clearTimeout(W)},[]),Oe.useEffect(()=>{const W=new URLSearchParams(location.hash.split("?")[1]??"");if(!W.has("autotest"))return;const he=setTimeout(()=>{const K=n.current;K&&(window.__np=K,K.startMatch({mode:W.get("mode")??"short",humanSide:W.get("side")==="0"?0:1,seed:Number(W.get("seed")??7),humans:1},W.get("level")??"normal"),K.enableAutopilot(),K.timeScale=Number(W.get("speed")??1),K.paused=!1,o("game"),y(!0),l(K.hud()))},400);return()=>clearTimeout(he)},[]),Oe.useEffect(()=>{const W=n.current;W&&(W.uiOpen=u||m||p),W&&(u||m)&&document.pointerLockElement&&document.exitPointerLock()},[u,m,p]),Oe.useEffect(()=>{if(a!=="game")return;const W=setInterval(()=>{var he;return l(((he=n.current)==null?void 0:he.hud())??null)},66);return()=>clearInterval(W)},[a]),Oe.useEffect(()=>{const W=he=>{if(a==="game"){if(he.code==="Backquote"||he.code==="F8"){he.preventDefault(),x(K=>!K);return}if(he.code==="Escape"&&(u||m)){d(!1),x(!1);return}he.code==="Escape"&&C&&!p&&(g(!0),n.current&&(n.current.paused=!0))}};return window.addEventListener("keydown",W),()=>window.removeEventListener("keydown",W)},[a,u,m,p,C]);const B=Oe.useCallback(()=>{const W=n.current;W&&(g(!1),d(!1),x(!1),W.uiOpen=!1,W.paused=!1,y(!0),C||W.lock())},[C]);Oe.useEffect(()=>{var W;!u&&!m&&a==="game"&&_&&!p&&!C&&!document.pointerLockElement&&((W=n.current)==null||W.lock())},[u,m]);const G=W=>{var he;r(W),U_(W),(he=n.current)==null||he.applySettings(W)},q=()=>{localStorage.setItem("nullpegel.setup.v1",JSON.stringify(w));let W=n.current;W&&((W.settings.quality!==i.quality||W.mapView.lamps.length===0&&i.quality>0)&&(P(),W=n.current,!W)||(L(gi().xp),W.startMatch({mode:w.mode,humanSide:w.side,seed:Math.random()*1e9|0,humans:1},w.mode==="train"?"normal":w.level),o("game"),y(C),g(!1),d(!1),l(W.hud()),C?(W.paused=!1,W.ensureAudio()):W.paused=!0))},X=()=>{var W,he;(W=n.current)==null||W.commitXp(),(he=n.current)==null||he.toMenu(),o("menu"),g(!1),d(!1),x(!1),E(gi())},ie=()=>{X(),s("/minispiele")},ue=b.jsxs("div",{className:`np-root ${C?"np-touch":""} ${i.colorblind?"np-cb":""}`,onContextMenu:W=>W.preventDefault(),children:[b.jsx("canvas",{ref:e,className:"np-canvas"}),b.jsx("canvas",{ref:t,className:"np-overlay"}),D&&b.jsxs("div",{className:"np-panel np-center",children:[b.jsx("h2",{children:"WebGL"}),b.jsx("p",{children:I("Dein Browser kann hier kein 3D darstellen. Bitte Hardwarebeschleunigung aktivieren oder einen anderen Browser versuchen.","Your browser cannot render 3D here. Please enable hardware acceleration or try another browser.")}),b.jsx("button",{className:"np-btn",onClick:()=>s("/minispiele"),children:I("Zurück","Back")})]}),a==="menu"&&b.jsx(G_,{L:I,profile:M,onPlay:()=>o("play"),onTrain:()=>{v({...w,mode:"train"}),o("play")},onInv:()=>o("inventory"),onSettings:()=>o("settings"),onQuit:ie}),a==="play"&&b.jsx(H_,{L:I,setup:w,setSetup:v,onBack:()=>o("menu"),onStart:q}),a==="inventory"&&b.jsx(eM,{L:I,profile:M,setProfile:W=>{var he;E(W),md(W),(he=n.current)==null||he.refreshProfile()},onBack:()=>o("menu"),lang:i.lang}),a==="settings"&&b.jsx(Z_,{L:I,s:i,set:G,onBack:()=>{var W;return o((W=n.current)!=null&&W.game?"game":"menu")}}),a==="game"&&c&&b.jsx(W_,{L:I,h:c,s:i,touch:C}),a==="game"&&c&&C&&!U&&b.jsx(tM,{eng:n,s:i,onBuy:()=>d(W=>!W),onScore:W=>f(W),onPause:()=>{g(!0),n.current&&(n.current.paused=!0)},h:c}),a==="game"&&u&&c&&b.jsx(j_,{L:I,eng:n,h:c,onClose:()=>d(!1),lang:i.lang}),a==="game"&&h&&b.jsx(Y_,{L:I,eng:n}),a==="game"&&m&&b.jsx(K_,{eng:n,onClose:()=>x(!1),L:I}),a==="game"&&!_&&!p&&b.jsx("div",{className:"np-click",onClick:B,children:b.jsxs("div",{className:"np-panel np-center",children:[b.jsx("div",{className:"np-kicker",children:I("Bereit","Ready")}),b.jsx("h2",{children:I("Klicken zum Spielen","Click to play")}),b.jsx(Md,{L:I,s:i})]})}),a==="game"&&p&&b.jsx(V_,{L:I,onResume:B,onSettings:()=>o("settings"),onMenu:X,s:i}),a==="over"&&b.jsx($_,{L:I,eng:n,xpBefore:S,onAgain:q,onMenu:X,lang:i.lang})]});return Pd.createPortal(ue,document.body)}function _d({small:s}){return b.jsxs("div",{className:`np-brand ${s?"sm":""}`,children:[b.jsxs("span",{className:"np-gauge","aria-hidden":"true",children:[b.jsx("i",{}),b.jsx("i",{}),b.jsx("i",{}),b.jsx("i",{}),b.jsx("i",{})]}),b.jsxs("b",{children:["NULL",b.jsx("span",{children:"PEGEL"})]})]})}function G_({L:s,profile:e,onPlay:t,onTrain:n,onInv:i,onSettings:r,onQuit:a}){const o=pa(e.xp);return b.jsxs("div",{className:"np-menu",children:[b.jsxs("div",{className:"np-menu-col",children:[b.jsx(_d,{}),b.jsx("p",{className:"np-tag",children:s("Taktischer 5-gegen-5-Shooter an der Nordseeküste. Deichwacht gegen Brandung – auf der Karte Siel.","Tactical 5v5 shooter on the North Sea coast. Dyke Watch versus Breakers – on the map Siel.")}),b.jsxs("nav",{className:"np-nav",children:[b.jsxs("button",{className:"np-btn big primary",onClick:t,children:[s("Spielen","Play"),b.jsx("small",{children:s("Match gegen Bots","Match vs bots")})]}),b.jsxs("button",{className:"np-btn big",onClick:n,children:[s("Training","Training"),b.jsx("small",{children:s("Ziele, Rückstoß, Bojen","Targets, recoil, grenades")})]}),b.jsxs("button",{className:"np-btn big",onClick:i,children:[s("Inventar","Inventory"),b.jsx("small",{children:s("Lackierungen, Messer, Handschuhe","Finishes, knives, gloves")})]}),b.jsxs("button",{className:"np-btn big",onClick:r,children:[s("Einstellungen","Settings"),b.jsx("small",{children:s("Steuerung, Grafik, Ton, Fadenkreuz","Controls, graphics, audio, crosshair")})]}),b.jsxs("button",{className:"np-btn big ghost",onClick:a,children:[s("Beenden","Quit"),b.jsx("small",{children:s("Zurück zu den Spielen","Back to the games")})]})]})]}),b.jsxs("div",{className:"np-menu-side",children:[b.jsxs("div",{className:"np-card np-rank",children:[b.jsx("div",{className:"np-kicker",children:s("Dienstgrad","Rank")}),b.jsxs("div",{className:"np-rank-row",children:[b.jsx("b",{children:o.lvl}),b.jsxs("div",{children:[b.jsx("div",{className:"np-bar",children:b.jsx("i",{style:{width:`${Math.round(o.k*100)}%`}})}),b.jsxs("small",{children:[e.xp," XP · ",s(`noch ${o.next} bis Stufe ${o.lvl+1}`,`${o.next} to level ${o.lvl+1}`)]})]})]})]}),b.jsxs("div",{className:"np-card np-lore",children:[b.jsx("div",{className:"np-kicker",children:s("Lage","Briefing")}),b.jsx("p",{children:s("Die Brandung will den Resonator an einer der beiden Pumpstationen anbringen. Die Deichwacht hält Pumpenhalle A und Trockendock B. In den letzten 45 Sekunden steigt das Wasser im Spülkanal.","The Breakers want to plant the resonator at one of the two pump stations. The Dyke Watch holds pump hall A and dry dock B. In the last 45 seconds the water in the flush channel rises.")})]})]})]})}function ms({value:s,options:e,onChange:t}){return b.jsx("div",{className:"np-seg",children:e.map(n=>b.jsxs("button",{className:n.v===s?"on":"","aria-pressed":n.v===s,onClick:()=>t(n.v),children:[n.label,n.sub&&b.jsx("small",{children:n.sub})]},String(n.v)))})}function H_({L:s,setup:e,setSetup:t,onBack:n,onStart:i}){return b.jsx("div",{className:"np-screen",children:b.jsxs("div",{className:"np-panel np-setup",children:[b.jsxs("header",{children:[b.jsx(_d,{small:!0}),b.jsx("h2",{children:s("Spiel einrichten","Set up a game")})]}),b.jsx("label",{className:"np-label",children:s("Modus","Mode")}),b.jsx(ms,{value:e.mode,onChange:r=>t({...e,mode:r}),options:[{v:"short",label:s("Kurzes Match","Short match"),sub:s("bis 7 Runden","first to 7")},{v:"match",label:s("Match","Match"),sub:s("bis 13, Verlängerung","first to 13, overtime")},{v:"dm",label:s("Jeder gegen jeden","Free for all"),sub:s("30 Treffer, sofort wieder da","30 kills, instant respawn")},{v:"train",label:s("Training","Training"),sub:s("Ziele, Bojenbahnen, unendlich Munition","targets, grenade arcs, infinite ammo")}]}),e.mode!=="train"&&e.mode!=="dm"&&b.jsxs(b.Fragment,{children:[b.jsx("label",{className:"np-label",children:s("Deine Seite zum Start","Your starting side")}),b.jsx(ms,{value:e.side,onChange:r=>t({...e,side:r}),options:[{v:1,label:"Brandung",sub:s("Angriff · Resonator anbringen","attack · plant the resonator")},{v:0,label:"Deichwacht",sub:s("Verteidigung · Stationen halten","defence · hold the stations")}]})]}),e.mode!=="train"&&b.jsxs(b.Fragment,{children:[b.jsx("label",{className:"np-label",children:s("Bots","Bots")}),b.jsx(ms,{value:e.level,onChange:r=>t({...e,level:r}),options:F_.map(r=>{const a=sd[r].react,o=`${Math.round(a[0]*1e3)}–${Math.round(a[1]*1e3)} ms`;return{v:r,label:s(...z_[r]),sub:s(`Reaktion ${o}`,`reaction ${o}`)}})})]}),b.jsxs("footer",{children:[b.jsx("button",{className:"np-btn ghost",onClick:n,children:s("Zurück","Back")}),b.jsx("button",{className:"np-btn primary",onClick:i,children:s("Los geht's","Start")})]})]})})}function Md({L:s,s:e}){const t=n=>b.jsx("kbd",{children:ec(e.keys[n])});return b.jsxs("div",{className:"np-keys",children:[b.jsxs("span",{children:[t("fwd"),t("left"),t("back"),t("right")," ",s("laufen","move")]}),b.jsxs("span",{children:[t("walk")," ",s("leise","walk")]}),b.jsxs("span",{children:[t("crouch")," ",s("ducken","crouch")]}),b.jsxs("span",{children:[t("jump")," ",s("springen","jump")]}),b.jsxs("span",{children:[t("buy")," ",s("kaufen","buy")]}),b.jsxs("span",{children:[t("use")," ",s("anbringen / abschalten","plant / defuse")]}),b.jsxs("span",{children:[t("reload")," ",s("nachladen","reload")]}),b.jsxs("span",{children:[t("score")," ",s("Punkte","score")]}),b.jsxs("span",{children:[b.jsx("kbd",{children:"^"})," ",s("Konsole","console")]})]})}function V_({L:s,onResume:e,onSettings:t,onMenu:n,s:i}){return b.jsx("div",{className:"np-dim",children:b.jsxs("div",{className:"np-panel np-center np-pause",children:[b.jsx("div",{className:"np-kicker",children:s("Pause","Paused")}),b.jsx("h2",{children:s("Spiel angehalten","Game paused")}),b.jsxs("nav",{className:"np-nav",children:[b.jsx("button",{className:"np-btn primary",onClick:e,children:s("Weiter","Resume")}),b.jsx("button",{className:"np-btn",onClick:t,children:s("Einstellungen","Settings")}),b.jsx("button",{className:"np-btn ghost",onClick:n,children:s("Match verlassen","Leave match")})]}),b.jsx(Md,{L:s,s:i})]})})}function W_({L:s,h:e,s:t,touch:n}){const i=d=>n?d===t.keys.buy?"Kauf":"E":ec(d),r=e.mySide===0?"dw":"br",a=e.mySide===0?"br":"dw",o=e.phase==="buy"?s("Kaufphase","Buy phase"):e.phase==="planted"?s("Resonator aktiv","Resonator active"):e.phase==="end"?s("Rundenende","Round over"):e.mode==="dm"?s("Jeder gegen jeden","Free for all"):e.mode==="train"?s("Training","Training"):s(`Runde ${e.round}`,`Round ${e.round}`),c=e.phase==="live"&&e.left<10||e.phase==="planted"&&e.left<10,l=e.hp<=25;let u="";return e.alive&&e.resonator&&e.inSite&&e.phase==="live"?u=s(`[${i(t.keys.use)}] halten: Resonator anbringen`,`Hold [${i(t.keys.use)}] to plant the resonator`):e.alive&&e.resonator&&e.phase==="live"?u=s("Du trägst den Resonator – bring ihn zu A oder B","You carry the resonator – take it to A or B"):e.alive&&e.res==="planted"&&e.mySide===0&&e.defuse===0?u=s(`Resonator finden und [${i(t.keys.use)}] halten zum Abschalten`,`Find the resonator and hold [${i(t.keys.use)}] to shut it down`):e.alive&&e.nearDrop?u=s(`[${i(t.keys.use)}] Waffe aufheben`,`[${i(t.keys.use)}] pick up weapon`):e.canBuy&&e.phase==="buy"&&(u=s(`[${i(t.keys.buy)}] Kaufmenü`,`[${i(t.keys.buy)}] buy menu`)),b.jsxs("div",{className:"np-hud",children:[b.jsxs("div",{className:"np-top",children:[e.mode==="dm"||e.mode==="train"?b.jsx("div",{className:"np-clock solo",children:b.jsxs("div",{className:"np-clock-face",children:[b.jsx("b",{className:c?"warn":"",children:e.mode==="train"?"∞":iu(e.left)}),b.jsx("small",{children:o})]})}):b.jsxs("div",{className:"np-clock",children:[b.jsxs("div",{className:`np-team ${r}`,children:[b.jsx("b",{children:e.score[0]}),b.jsx(su,{n:e.aliveMine,side:r})]}),b.jsxs("div",{className:"np-clock-face",children:[b.jsx("b",{className:c?"warn":"",children:iu(e.left)}),b.jsx("small",{children:o}),e.res==="planted"&&b.jsx("i",{className:"np-res-dot"})]}),b.jsxs("div",{className:`np-team ${a}`,children:[b.jsx("b",{children:e.score[1]}),b.jsx(su,{n:e.aliveEnemy,side:a})]})]}),e.flood>0&&b.jsxs("div",{className:"np-flood",children:[b.jsx("span",{children:s("Flutpegel","Flood level")}),b.jsx("div",{className:"np-bar water",children:b.jsx("i",{style:{width:`${Math.round(e.flood*100)}%`}})})]})]}),b.jsx("div",{className:"np-zone",children:e.zone}),t.showFps&&b.jsxs("div",{className:"np-fps",children:[e.fps," FPS"]}),b.jsx("div",{className:"np-feed",children:e.killfeed.map((d,h)=>b.jsxs("div",{className:`np-kill ${d.me?"me":""}`,children:[b.jsx("span",{className:d.kTeam===0?"dw":d.kTeam===1?"br":"",children:d.killer}),b.jsxs("em",{children:[ws(d.w)?b.jsx("img",{className:"np-ico",src:ws(d.w),alt:eu(d.w)}):eu(d.w),d.head?" ◎":"",d.wall?" ⟂":""]}),b.jsx("span",{className:d.vTeam===0?"dw":"br",children:d.victim})]},`${d.t}-${h}`))}),b.jsx("div",{className:"np-radio",children:e.radio.map((d,h)=>b.jsxs("div",{children:[d.who&&b.jsxs("b",{children:[d.who,":"]})," ",d.text]},`${d.t}-${h}`))}),e.banner&&b.jsxs("div",{className:`np-banner ${e.banner.tone}`,children:[b.jsx("b",{children:e.banner.title}),e.banner.sub&&b.jsx("small",{children:e.banner.sub})]},e.banner.t),e.spectating&&b.jsxs("div",{className:"np-spec",children:[s("Zuschauen","Spectating"),": ",b.jsx("b",{children:e.name})," ",b.jsx("small",{children:s("Klick: nächster Mitspieler","Click: next teammate")})]}),!e.alive&&!e.spectating&&e.mode!=="dm"&&b.jsx("div",{className:"np-spec",children:s("Ausgeschaltet – nächste Runde gehts weiter","Eliminated – back next round")}),!e.alive&&e.mode==="dm"&&b.jsx("div",{className:"np-spec",children:s("Gleich wieder dabei …","Respawning …")}),(e.plant>0||e.defuse>0)&&b.jsxs("div",{className:"np-progress",children:[b.jsx("span",{children:e.plant>0?s("Resonator wird angebracht","Planting resonator"):s("Resonator wird abgeschaltet","Shutting down resonator")}),b.jsx("div",{className:"np-bar",children:b.jsx("i",{style:{width:`${Math.round((e.plant||e.defuse)*100)}%`}})})]}),u&&b.jsx("div",{className:"np-hint",children:u}),b.jsxs("div",{className:`np-vitals ${l?"low":""}`,children:[b.jsxs("div",{className:"np-dial",children:[b.jsx(ru,{k:e.hp/100,color:l?"#ff5a4a":"#5cf2a8"}),b.jsx("b",{children:e.hp}),b.jsx("small",{children:s("Leben","Health")})]}),b.jsxs("div",{className:"np-dial",children:[b.jsx(ru,{k:e.armor/100,color:"#8fc7ff"}),b.jsx("b",{children:e.armor}),b.jsx("small",{children:e.helmet?s("Weste + Helm","Vest + helmet"):s("Weste","Vest")})]}),e.kit&&b.jsx("div",{className:"np-chip",children:s("Werkzeug","Kit")}),e.mode!=="dm"&&e.mode!=="train"&&b.jsxs("div",{className:`np-money ${e.canBuy?"on":""}`,children:[e.money.toLocaleString("de-DE")," ",b.jsx("small",{children:"Taler"})]})]}),b.jsxs("div",{className:"np-arms",children:[b.jsxs("div",{className:"np-ammo",children:[e.ammo>=0?b.jsxs(b.Fragment,{children:[b.jsx("b",{className:e.ammo<=Math.ceil(e.mag*.2)?"warn":"",children:e.ammo}),b.jsxs("span",{children:["/ ",e.reserve]})]}):b.jsx("b",{className:"sm",children:e.weapon}),e.reloading&&b.jsx("em",{children:s("lädt …","reloading …")})]}),b.jsx("div",{className:"np-wname",children:e.ammo>=0&&e.weapon}),b.jsxs("div",{className:"np-slots",children:[e.primary&&b.jsxs("span",{className:e.slot===1?"on":"",children:[b.jsx("kbd",{children:"1"}),e.primary]}),e.secondary&&b.jsxs("span",{className:e.slot===2?"on":"",children:[b.jsx("kbd",{children:"2"}),e.secondary]}),b.jsxs("span",{className:e.slot===3?"on":"",children:[b.jsx("kbd",{children:"3"}),s("Messer","Knife")]}),e.nades.length>0&&b.jsxs("span",{className:e.slot===4?"on":"",children:[b.jsx("kbd",{children:"4"}),e.nades.map((d,h)=>b.jsx("i",{className:`np-nade ${d}`,title:Et[d].name},h))]}),e.resonator&&b.jsxs("span",{className:`res ${e.slot===5?"on":""}`,children:[b.jsx("kbd",{children:"5"}),"Resonator"]})]})]})]})}function su({n:s,side:e}){return b.jsx("span",{className:`np-pips ${e}`,children:Array.from({length:5},(t,n)=>b.jsx("i",{className:n<s?"on":""},n))})}function ru({k:s,color:e}){const n=2*Math.PI*22,i=Math.max(0,Math.min(1,s));return b.jsxs("svg",{viewBox:"0 0 54 54",className:"np-dial-svg","aria-hidden":"true",children:[b.jsx("circle",{cx:"27",cy:"27",r:22,fill:"none",stroke:"rgba(255,255,255,0.12)",strokeWidth:"5"}),b.jsx("circle",{cx:"27",cy:"27",r:22,fill:"none",stroke:e,strokeWidth:"5",strokeLinecap:"round",strokeDasharray:`${n*i*.75} ${n}`,transform:"rotate(135 27 27)"}),Array.from({length:9},(r,a)=>{const o=(135+a*33.75)*Math.PI/180;return b.jsx("line",{x1:27+Math.cos(o)*15,y1:27+Math.sin(o)*15,x2:27+Math.cos(o)*17.5,y2:27+Math.sin(o)*17.5,stroke:"rgba(242,194,48,0.55)",strokeWidth:"1"},a)})]})}function X_(s,e){return s in Le?Le[s].name:s in Et?e==="en"?O_[s]:Et[s].name:{vest:["Schutzweste","Vest"],vestHelmet:["Weste + Helm","Vest + helmet"],kit:["Werkzeugrolle","Defuse kit"]}[s][e==="en"?1:0]}function q_(s,e){const t=e==="en";if(s in Le){const n=Le[s];return`${cd[n.kind][t?1:0]} · ${n.damage}${n.pellets>1?`×${n.pellets}`:""} ${t?"dmg":"Schaden"} · ${n.mag} ${t?"rds":"Schuss"}`}return s in Et?{nebel:["16 s Sichtschutz, füllt Räume","16 s cover, fills rooms"],blitz:["blendet alle, die hinsehen","blinds everyone looking"],spreng:["Splitterschaden im Umkreis","blast damage around it"],brand:["7 s Feuerfläche, Nebel löscht","7 s fire, smoke puts it out"],koeder:["täuscht Schritte und Schüsse vor","fakes steps and shots"]}[s][t?1:0]:{vest:["100 Panzerung","100 armour"],vestHelmet:["Panzerung und Kopfschutz","armour and head protection"],kit:["Abschalten in 5 s statt 10 s","shut down in 5 s instead of 10 s"]}[s][t?1:0]}function j_({L:s,eng:e,h:t,onClose:n,lang:i}){const[r,a]=Oe.useState(null),[o,c]=Oe.useState(-1),[,l]=Oe.useState(0);xd(),Oe.useEffect(()=>{t.canBuy||n()},[t.canBuy]);const u=e.current,d=u==null?void 0:u.game,h=u==null?void 0:u.me,f=d&&h?d.players.filter(_=>_!==h&&_.alive&&_.squad===h.squad&&!_.dummy&&d.cfg.mode!=="dm"):[],p=Oe.useCallback((_,y=!1)=>{const M=e.current;!(M!=null&&M.game)||!M.me||(y?M.game.sell(M.me,_):M.game.buy(M.me,_,o),l(E=>E+1))},[e,o]);if(Oe.useEffect(()=>{const _=y=>{var w;const M=(w=/^Digit([1-9])$/.exec(y.code))==null?void 0:w[1];if(!M){y.code==="Backspace"&&a(null);return}y.preventDefault(),y.stopPropagation();const E=Number(M)-1;if(r===null)E<To.length&&a(E);else{const v=To[r].items[E];v&&p(v),a(null)}};return window.addEventListener("keydown",_,!0),()=>window.removeEventListener("keydown",_,!0)},[r,p]),!d||!h)return null;const g=_=>{var y,M;return((y=h.primary)==null?void 0:y.id)===_||((M=h.secondary)==null?void 0:M.id)===_||_==="vest"&&h.armor>=100||_==="vestHelmet"&&h.helmet||_==="kit"&&h.kit},m=_=>d.phase==="buy"&&h.bought.some(y=>y.item===_),x=d.cfg.mode==="dm"||d.cfg.mode==="train";return b.jsx("div",{className:"np-dim",onMouseDown:_=>{_.target===_.currentTarget&&n()},children:b.jsxs("div",{className:"np-panel np-buy",children:[b.jsxs("header",{children:[b.jsxs("div",{children:[b.jsxs("div",{className:"np-kicker",children:[s("Kaufmenü","Buy menu")," · ",d.side(h)===0?"Deichwacht":"Brandung"]}),b.jsx("h2",{children:x?s("Alles frei","Everything free"):b.jsxs(b.Fragment,{children:[h.money.toLocaleString("de-DE")," ",b.jsx("small",{children:"Taler"})]})})]}),b.jsxs("div",{className:"np-buy-meta",children:[d.phase==="buy"&&b.jsx("span",{className:"np-chip",children:s(`Kaufzeit ${Math.ceil(d.phaseEnd-d.time)} s`,`Buy time ${Math.ceil(d.phaseEnd-d.time)} s`)}),f.length>0&&b.jsxs("label",{className:"np-for",children:[s("Kaufen für","Buy for")," ",b.jsxs("select",{value:o,onChange:_=>c(Number(_.target.value)),children:[b.jsx("option",{value:-1,children:s("mich","me")}),f.map(_=>b.jsxs("option",{value:_.id,children:[_.name," (",_.money,")"]},_.id))]})]}),b.jsxs("button",{className:"np-btn ghost sm",onClick:n,children:[s("Schließen","Close")," ",b.jsx("kbd",{children:"B"})]})]})]}),b.jsx("div",{className:"np-buy-grid",children:To.map((_,y)=>b.jsxs("section",{className:r===y?"on":"",children:[b.jsxs("h3",{children:[b.jsx("kbd",{children:y+1}),s(_.de,_.en)]}),_.items.map((M,E)=>{const w=d.buyable(h,M),v=g(M),S=m(M),L=M in Et?h.nades.filter(C=>C===M).length:0;return b.jsxs("button",{className:`np-item ${w?"off":""} ${v?"own":""}`,onClick:()=>p(M),onContextMenu:C=>{C.preventDefault(),S&&p(M,!0)},title:w?i==="en"?k_[w]??w:w:"",children:[b.jsx("span",{className:"k",children:r===y?E+1:""}),ws(M)&&b.jsx("img",{className:"np-ico",src:ws(M),alt:""}),b.jsxs("span",{className:"n",children:[X_(M,i),L>0&&b.jsxs("em",{children:[" ×",L]}),b.jsx("small",{children:q_(M,i)})]}),b.jsx("span",{className:"p",children:x?"—":M==="vestHelmet"&&h.armor>=100&&!h.helmet?Js.vestHelmet-Js.vest:d.price(M)}),S&&b.jsx("span",{className:"r",onClick:C=>{C.stopPropagation(),p(M,!0)},title:s("Zurückgeben","Refund"),children:"↺"})]},M)})]},_.id))}),b.jsxs("footer",{className:"np-buy-foot",children:[s(`Ziffern: Gruppe, dann Gegenstand · Rechtsklick oder ↺: in der Kaufzeit zurückgeben · höchstens ${vl} Bojen`,`Digits: group, then item · right-click or ↺: refund during buy time · max ${vl} grenades`),t.phase!=="buy"&&!x&&b.jsxs("b",{children:[" · ",s("Kaufzeit vorbei","Buy time over")]})]})]})})}function Y_({L:s,eng:e}){var c,l;const[,t]=Oe.useState(0);Oe.useEffect(()=>{const u=setInterval(()=>t(d=>d+1),250);return()=>clearInterval(u)},[]);const n=(c=e.current)==null?void 0:c.game,i=(l=e.current)==null?void 0:l.me;if(!n||!i)return null;const r=u=>u.sort((d,h)=>h.stats.kills-d.stats.kills||d.stats.deaths-h.stats.deaths).map(d=>b.jsxs("tr",{className:`${d===i?"me":""} ${d.alive?"":"dead"}`,children:[b.jsxs("td",{className:"nm",children:[d.name,d.resonator&&b.jsx("i",{className:"np-res-ico",title:"Resonator"})]}),b.jsx("td",{children:d.stats.kills}),b.jsx("td",{children:d.stats.assists}),b.jsx("td",{children:d.stats.deaths}),b.jsx("td",{children:Math.round(d.stats.damage/Math.max(1,n.round-(n.phase==="buy"?1:0)))}),b.jsxs("td",{children:[d.stats.kills?Math.round(d.stats.hs/d.stats.kills*100):0,"%"]}),b.jsx("td",{children:d.stats.mvp?`★${d.stats.mvp}`:""}),b.jsx("td",{children:d.squad===i.squad||n.cfg.mode==="dm"?d.money:""})]},d.id)),a=b.jsx("thead",{children:b.jsxs("tr",{children:[b.jsx("th",{children:s("Name","Name")}),b.jsx("th",{children:"K"}),b.jsx("th",{children:"A"}),b.jsx("th",{children:"T"}),b.jsx("th",{title:s("Schaden pro Runde","Damage per round"),children:"SpR"}),b.jsx("th",{children:s("Kopf","HS")}),b.jsx("th",{children:"MVP"}),b.jsx("th",{children:s("Geld","Money")})]})});if(n.cfg.mode==="dm"||n.cfg.mode==="train")return b.jsxs("div",{className:"np-score np-panel",children:[b.jsx("h2",{children:n.cfg.mode==="dm"?s(`Jeder gegen jeden · bis ${n.dmLimit}`,`Free for all · first to ${n.dmLimit}`):s("Training","Training")}),b.jsxs("table",{children:[a,b.jsx("tbody",{children:r(n.players.filter(u=>!u.dummy))})]})]});const o=[i.squad,1-i.squad];return b.jsxs("div",{className:"np-score np-panel",children:[b.jsx("div",{className:"np-score-head",children:o.map((u,d)=>b.jsxs("div",{className:n.side({squad:u})===0?"dw":"br",children:[b.jsx("b",{children:n.score[u]}),b.jsxs("span",{children:[n.side({squad:u})===0?"Deichwacht":"Brandung",d===0?s(" · dein Team"," · your team"):""]})]},u))}),b.jsx("div",{className:"np-history",children:n.history.map((u,d)=>b.jsx("i",{className:`${u.winner===i.squad?"win":"loss"} ${u.side===0?"dw":"br"}`,title:u.reason,children:{elim:"✕",time:"⏱",boom:"✹",defuse:"✓"}[u.reason]??"·"},d))}),o.map(u=>b.jsxs("table",{className:n.side({squad:u})===0?"dw":"br",children:[a,b.jsx("tbody",{children:r(n.players.filter(d=>d.squad===u))})]},u))]})}function $_({L:s,eng:e,xpBefore:t,onAgain:n,onMenu:i,lang:r}){var f,p;const a=(f=e.current)==null?void 0:f.game,o=(p=e.current)==null?void 0:p.me,c=gi();if(!a||!o)return null;const l=a.cfg.mode==="dm",u=l?[...a.players].sort((g,m)=>m.stats.kills-g.stats.kills)[0]===o:a.score[o.squad]>a.score[1-o.squad],d=[...Ta.filter(g=>g.xp>t&&g.xp<=c.xp).map(g=>r==="en"?g.en:g.name),...ud.filter(g=>g.xp>t&&g.xp<=c.xp).map(g=>r==="en"?g.en:g.name),...dd.filter(g=>g.xp>t&&g.xp<=c.xp).map(g=>r==="en"?g.en:g.name)],h=o.stats;return b.jsx("div",{className:"np-dim",children:b.jsxs("div",{className:`np-panel np-over ${u?"win":"loss"}`,children:[b.jsx("div",{className:"np-kicker",children:s("Match beendet","Match over")}),b.jsx("h1",{children:u?s("Sieg","Victory"):s("Niederlage","Defeat")}),!l&&b.jsxs("div",{className:"np-final",children:[b.jsx("b",{children:a.score[o.squad]}),b.jsx("span",{children:":"}),b.jsx("b",{children:a.score[1-o.squad]})]}),b.jsxs("div",{className:"np-stats",children:[b.jsxs("div",{children:[b.jsx("b",{children:h.kills}),b.jsx("small",{children:s("Ausgeschaltet","Kills")})]}),b.jsxs("div",{children:[b.jsx("b",{children:h.deaths}),b.jsx("small",{children:s("Tode","Deaths")})]}),b.jsxs("div",{children:[b.jsx("b",{children:h.assists}),b.jsx("small",{children:s("Vorlagen","Assists")})]}),b.jsxs("div",{children:[b.jsxs("b",{children:[h.kills?Math.round(h.hs/h.kills*100):0,"%"]}),b.jsx("small",{children:s("Kopftreffer","Headshots")})]}),b.jsxs("div",{children:[b.jsx("b",{children:Math.round(h.damage/Math.max(1,a.round))}),b.jsx("small",{children:s("Schaden/Runde","Damage/round")})]}),b.jsxs("div",{children:[b.jsx("b",{children:h.mvp}),b.jsx("small",{children:"MVP"})]})]}),b.jsxs("div",{className:"np-xp",children:[b.jsxs("span",{children:["+",c.xp-t," XP"]}),b.jsx("div",{className:"np-bar",children:b.jsx("i",{style:{width:`${Math.round(pa(c.xp).k*100)}%`}})}),b.jsx("small",{children:s(`Stufe ${pa(c.xp).lvl}`,`Level ${pa(c.xp).lvl}`)})]}),d.length>0&&b.jsxs("div",{className:"np-unlocks",children:[b.jsx("div",{className:"np-kicker",children:s("Neu freigeschaltet","Newly unlocked")}),d.map(g=>b.jsx("span",{className:"np-chip gold",children:g},g))]}),b.jsxs("footer",{children:[b.jsx("button",{className:"np-btn ghost",onClick:i,children:s("Hauptmenü","Main menu")}),b.jsx("button",{className:"np-btn primary",onClick:n,children:s("Nochmal","Play again")})]})]})})}function K_({eng:s,onClose:e,L:t}){const[n,i]=Oe.useState([t("Konsole – „help“ für alle Befehle","Console – type “help” for all commands")]),[r,a]=Oe.useState(""),o=Oe.useRef(null);return Oe.useEffect(()=>{setTimeout(()=>{var c;return(c=o.current)==null?void 0:c.focus()},0)},[]),b.jsxs("div",{className:"np-console",children:[b.jsx("div",{className:"np-console-out",children:n.map((c,l)=>b.jsx("div",{children:c},l))}),b.jsx("form",{onSubmit:c=>{var u;if(c.preventDefault(),!r.trim())return;const l=((u=s.current)==null?void 0:u.command(r))??"";i(d=>[...d.slice(-40),`> ${r}`,l]),a("")},children:b.jsx("input",{ref:o,value:r,onChange:c=>a(c.target.value.replace(/[`^]/g,"")),onKeyDown:c=>{(c.code==="Backquote"||c.code==="Escape"||c.code==="F8")&&(c.preventDefault(),e()),c.stopPropagation()},spellCheck:!1,autoComplete:"off",placeholder:"bot_add · money 16000 · noclip · give leuchtturm · round_restart · show_nav"})})]})}function _n({label:s,value:e,min:t,max:n,step:i,onChange:r,fmt:a}){return b.jsxs("label",{className:"np-slider",children:[b.jsx("span",{children:s}),b.jsx("input",{type:"range",min:t,max:n,step:i,value:e,onChange:o=>r(Number(o.target.value))}),b.jsx("b",{children:a?a(e):e})]})}function Zn({label:s,value:e,onChange:t,sub:n}){return b.jsxs("label",{className:"np-toggle",children:[b.jsxs("span",{children:[s,n&&b.jsx("small",{children:n})]}),b.jsx("button",{role:"switch","aria-checked":e,className:e?"on":"",onClick:()=>t(!e),children:b.jsx("i",{})})]})}function Z_({L:s,s:e,set:t,onBack:n}){const[i,r]=Oe.useState("ctl"),[a,o]=Oe.useState(null);Oe.useEffect(()=>{if(!a)return;const l=u=>{if(u.preventDefault(),u.stopPropagation(),u.code!=="Escape"){const d={...e.keys};for(const h of Object.keys(d))d[h]===u.code&&(d[h]=e.keys[a]);d[a]=u.code,t({...e,keys:d})}o(null)};return window.addEventListener("keydown",l,!0),()=>window.removeEventListener("keydown",l,!0)},[a,e,t]);const c=[["ctl",s("Steuerung","Controls")],["gfx",s("Grafik","Graphics")],["snd",s("Ton","Audio")],["xh",s("Fadenkreuz","Crosshair")],["misc",s("Sonstiges","Other")]];return b.jsx("div",{className:"np-screen",children:b.jsxs("div",{className:"np-panel np-settings",children:[b.jsxs("header",{children:[b.jsx("h2",{children:s("Einstellungen","Settings")}),b.jsx("nav",{className:"np-tabs",children:c.map(([l,u])=>b.jsx("button",{className:i===l?"on":"",onClick:()=>r(l),children:u},l))})]}),b.jsxs("div",{className:"np-settings-body",children:[i==="ctl"&&b.jsxs(b.Fragment,{children:[b.jsx(_n,{label:s("Mausempfindlichkeit","Mouse sensitivity"),value:e.sens,min:.1,max:4,step:.05,onChange:l=>t({...e,sens:l}),fmt:l=>l.toFixed(2)}),b.jsx(_n,{label:s("Sichtfeld (horizontal)","Field of view (horizontal)"),value:e.fov,min:70,max:110,step:1,onChange:l=>t({...e,fov:l}),fmt:l=>`${l}°`}),b.jsx(Zn,{label:s("Maus-Y umkehren","Invert mouse Y"),value:e.invertY,onChange:l=>t({...e,invertY:l})}),b.jsx(_n,{label:s("Waffenschwanken","Weapon bob"),value:e.bob,min:0,max:1.5,step:.05,onChange:l=>t({...e,bob:l}),fmt:l=>`${Math.round(l*100)} %`}),b.jsx("div",{className:"np-binds",children:Object.keys(tu).map(l=>b.jsxs("div",{className:"np-bind",children:[b.jsx("span",{children:s(...tu[l])}),b.jsx("button",{className:a===l?"wait":"",onClick:()=>o(l),children:a===l?s("Taste drücken …","Press a key …"):ec(e.keys[l])})]},l))}),b.jsx("button",{className:"np-btn ghost sm",onClick:()=>t({...e,keys:{...Ql}}),children:s("Tasten zurücksetzen","Reset keys")})]}),i==="gfx"&&b.jsxs(b.Fragment,{children:[b.jsx("label",{className:"np-label",children:s("Qualität","Quality")}),b.jsx(ms,{value:e.quality,onChange:l=>t({...e,quality:l}),options:[{v:0,label:s("Niedrig","Low"),sub:s("ohne Schatten","no shadows")},{v:1,label:s("Mittel","Medium"),sub:s("Schatten, 4 Lampen","shadows, 4 lamps")},{v:2,label:s("Hoch","High"),sub:s("4K-Schatten, 7 Lampen","4K shadows, 7 lamps")},{v:3,label:s("Extra hoch","Ultra"),sub:s("+ Leuchteffekt, volle Auflösung","+ bloom, full resolution")}]}),b.jsx("p",{className:"np-note",children:s("Schattenauflösung und Lampenzahl gelten ab dem nächsten Match, der Rest sofort.","Shadow resolution and lamp count apply from the next match, the rest right away.")}),b.jsx(_n,{label:s("Renderauflösung","Render scale"),value:e.scale,min:.5,max:1,step:.05,onChange:l=>t({...e,scale:l}),fmt:l=>`${Math.round(l*100)} %`}),b.jsx(Zn,{label:s("Auflösung automatisch senken, wenn es ruckelt","Lower resolution automatically when it stutters"),value:e.autoRes,onChange:l=>t({...e,autoRes:l})}),b.jsx(Zn,{label:s("Schatten","Shadows"),value:e.shadows,onChange:l=>t({...e,shadows:l})}),b.jsx("label",{className:"np-label",children:s("Bildrate begrenzen","Frame rate limit")}),b.jsx(ms,{value:e.fpsCap,onChange:l=>t({...e,fpsCap:l}),options:[{v:0,label:s("Bildschirm","Display")},{v:30,label:"30"},{v:60,label:"60"},{v:120,label:"120"}]}),b.jsx(Zn,{label:s("Bildrate anzeigen","Show frame rate"),value:e.showFps,onChange:l=>t({...e,showFps:l})})]}),i==="snd"&&b.jsxs(b.Fragment,{children:[b.jsx(_n,{label:s("Gesamt","Master"),value:e.vol.master,min:0,max:1,step:.05,onChange:l=>t({...e,vol:{...e.vol,master:l}}),fmt:l=>`${Math.round(l*100)} %`}),b.jsx(_n,{label:s("Effekte","Effects"),value:e.vol.sfx,min:0,max:1,step:.05,onChange:l=>t({...e,vol:{...e.vol,sfx:l}}),fmt:l=>`${Math.round(l*100)} %`}),b.jsx(_n,{label:s("Musik","Music"),value:e.vol.music,min:0,max:1,step:.05,onChange:l=>t({...e,vol:{...e.vol,music:l}}),fmt:l=>`${Math.round(l*100)} %`}),b.jsx(_n,{label:s("Umgebung","Ambience"),value:e.vol.amb,min:0,max:1,step:.05,onChange:l=>t({...e,vol:{...e.vol,amb:l}}),fmt:l=>`${Math.round(l*100)} %`}),b.jsx("p",{className:"np-note",children:s("Kopfhörer empfohlen: Schritte und Schüsse kommen räumlich aus ihrer Richtung, hinter Wänden gedämpft.","Headphones recommended: steps and shots come from their direction, muffled behind walls.")})]}),i==="xh"&&b.jsx(J_,{L:s,s:e,set:t}),i==="misc"&&b.jsxs(b.Fragment,{children:[b.jsx("label",{className:"np-label",children:s("Sprache","Language")}),b.jsx(ms,{value:e.lang,onChange:l=>t({...e,lang:l}),options:[{v:"de",label:"Deutsch"},{v:"en",label:"English"}]}),b.jsx(Zn,{label:s("Farbenblind-Modus","Colour-blind mode"),sub:s("Gegner weiß markiert, Teams mit Formen statt nur Farben","enemies marked white, teams with shapes, not only colours"),value:e.colorblind,onChange:l=>t({...e,colorblind:l})}),b.jsx("button",{className:"np-btn ghost sm",onClick:()=>t({...Ys,lang:e.lang}),children:s("Alles zurücksetzen","Reset everything")})]})]}),b.jsx("footer",{children:b.jsx("button",{className:"np-btn primary",onClick:n,children:s("Fertig","Done")})})]})})}function J_({L:s,s:e,set:t}){const n=Oe.useRef(null),i=e.crosshair,r=o=>t({...e,crosshair:{...i,...o}});Oe.useEffect(()=>{const o=n.current;if(!o)return;let c=0;const l=u=>{c=requestAnimationFrame(l);const d=o.getContext("2d"),h=o.width=o.clientWidth*2,f=o.height=o.clientHeight*2;d.scale(2,2);const p=d.createLinearGradient(0,0,0,f/2);p.addColorStop(0,"#5d7180"),p.addColorStop(1,"#2b3439"),d.fillStyle=p,d.fillRect(0,0,h,f),d.fillStyle="#8a979c",d.fillRect(0,f/4,h/2,f/4);const g=h/4,m=f/4,x=i.dynamic?(Math.sin(u/500)*.5+.5)*12:0,_=i.gap+x,y=i.size,M=i.thick;d.globalAlpha=i.alpha;const E=(w,v,S,L)=>{i.outline&&(d.fillStyle="rgba(0,0,0,0.85)",d.fillRect(w-1,v-1,S+2,L+2)),d.fillStyle=i.color,d.fillRect(w,v,S,L)};E(g-_-y,m-M/2,y,M),E(g+_,m-M/2,y,M),E(g-M/2,m-_-y,M,y),E(g-M/2,m+_,M,y),i.dot&&E(g-M/2,m-M/2,M,M),d.globalAlpha=1};return c=requestAnimationFrame(l),()=>cancelAnimationFrame(c)},[i]);const a=["#5cf2a8","#f2c230","#ffffff","#ff4f6d","#4fd7ff","#ff9a3c","#c77dff"];return b.jsxs("div",{className:"np-xh",children:[b.jsx("canvas",{ref:n,className:"np-xh-prev"}),b.jsxs("div",{children:[b.jsx(_n,{label:s("Länge","Length"),value:i.size,min:1,max:20,step:1,onChange:o=>r({size:o})}),b.jsx(_n,{label:s("Dicke","Thickness"),value:i.thick,min:1,max:6,step:.5,onChange:o=>r({thick:o})}),b.jsx(_n,{label:s("Abstand","Gap"),value:i.gap,min:0,max:14,step:1,onChange:o=>r({gap:o})}),b.jsx(_n,{label:s("Deckkraft","Opacity"),value:i.alpha,min:.2,max:1,step:.05,onChange:o=>r({alpha:o}),fmt:o=>`${Math.round(o*100)} %`}),b.jsxs("div",{className:"np-colors",children:[a.map(o=>b.jsx("button",{style:{background:o},className:i.color===o?"on":"","aria-label":o,onClick:()=>r({color:o})},o)),b.jsx("input",{type:"color",value:i.color,onChange:o=>r({color:o.target.value}),"aria-label":s("Eigene Farbe","Custom colour")})]}),b.jsx(Zn,{label:s("Punkt in der Mitte","Centre dot"),value:i.dot,onChange:o=>r({dot:o})}),b.jsx(Zn,{label:s("Umriss","Outline"),value:i.outline,onChange:o=>r({outline:o})}),b.jsx(Zn,{label:s("Dynamisch (zeigt Streuung)","Dynamic (shows spread)"),value:i.dynamic,onChange:o=>r({dynamic:o})}),b.jsx(Zn,{label:s("Streukreis einblenden","Show spread circle"),value:e.showSpread,onChange:o=>t({...e,showSpread:o})})]})]})}const Q_=["moewe","krabbe","anker","stint","kescher","lotse","brecher","dorn","leuchtturm","walross"],ea=[{...Ta[0],id:0,name:"Werkslack",en:"Factory paint",xp:0},...Ta];function eM({L:s,profile:e,setProfile:t,onBack:n,lang:i}){const[r,a]=Oe.useState("lotse"),[o,c]=Oe.useState(e.equipped[r]??0),l=Oe.useRef(null),u=Oe.useRef(null),d=Oe.useRef({on:!1,x:0,rot:.6,vel:0});Oe.useEffect(()=>c(e.equipped[r]??0),[r]),Oe.useEffect(()=>{const g=l.current;if(!g)return;let m;try{m=new Kl({canvas:g,antialias:!0,alpha:!0})}catch{return}m.setPixelRatio(Math.min(2,devicePixelRatio)),m.toneMapping=Es,m.outputColorSpace=Ft;const x=new vs,_=new ki(m);x.environment=_.fromScene(new id,.04).texture,_.dispose();const y=new Ss(16765608,2.2);y.position.set(-2,3,2),x.add(y);const M=new Ss(8370431,1.6);M.position.set(2,1,-2),x.add(M);const E=new cn(30,1,.01,20);E.position.set(0,.12,1.55),E.lookAt(0,0,0);const w=new yt;x.add(w),u.current={r:m,s:x,c:E,holder:w};let v=0;const S=L=>{v=requestAnimationFrame(S);const C=g.clientWidth,D=g.clientHeight;g.width!==Math.round(C*m.getPixelRatio())&&(m.setSize(C,D,!1),E.aspect=C/D,E.updateProjectionMatrix());const O=d.current;O.on||(O.vel*=.95,O.rot+=O.vel+.004),w.rotation.y=O.rot,w.rotation.x=Math.sin(L/1800)*.06,fd(L/1e3),m.render(x,E)};return v=requestAnimationFrame(S),()=>{cancelAnimationFrame(v),m.dispose(),u.current=null}},[]),Oe.useEffect(()=>{const g=u.current;if(!g)return;g.holder.clear();const m=Fa(r,o,e.seeds[r]??.37),x=new si().setFromObject(m),_=x.getSize(new k),y=x.getCenter(new k);m.position.sub(y);const M=.9/Math.max(_.x,_.y,_.z),E=new yt;E.add(m),E.scale.setScalar(M),E.rotation.y=Math.PI/2,g.holder.add(E)},[r,o,e.seeds]);const h=ea.find(g=>g.id===o)??ea[0],f=e.xp>=h.xp,p=(e.equipped[r]??0)===o;return b.jsx("div",{className:"np-screen",children:b.jsxs("div",{className:"np-panel np-inv",children:[b.jsxs("header",{children:[b.jsx("h2",{children:s("Inventar","Inventory")}),b.jsxs("span",{className:"np-chip",children:[e.xp," XP"]})]}),b.jsxs("div",{className:"np-inv-body",children:[b.jsx("div",{className:"np-inv-list",children:Q_.map(g=>{var m;return b.jsxs("button",{className:g===r?"on":"",onClick:()=>a(g),children:[ws(g)&&b.jsx("img",{className:"np-ico",src:ws(g),alt:""}),Le[g].name,b.jsxs("small",{children:[cd[Le[g].kind][i==="en"?1:0]," · ",(m=ea.find(x=>x.id===(e.equipped[g]??0)))==null?void 0:m[i==="en"?"en":"name"]]})]},g)})}),b.jsxs("div",{className:"np-inv-stage",children:[b.jsx("canvas",{ref:l,className:"np-inv-canvas",onPointerDown:g=>{d.current.on=!0,d.current.x=g.clientX,g.target.setPointerCapture(g.pointerId)},onPointerMove:g=>{const m=d.current;if(!m.on)return;const x=(g.clientX-m.x)*.01;m.rot+=x,m.vel=x,m.x=g.clientX},onPointerUp:()=>{d.current.on=!1}}),b.jsxs("div",{className:"np-inv-info",children:[b.jsxs("b",{children:[Le[r].name," | ",i==="en"?h.en:h.name]}),b.jsxs("span",{style:{color:Hh[h.tier]},children:[i==="en"?Vh[h.tier]:h.tier,h.animated?s(" · bewegt"," · animated"):""]}),f?b.jsx("button",{className:"np-btn primary sm",disabled:p,onClick:()=>t({...e,equipped:{...e.equipped,[r]:o}}),children:p?s("Ausgerüstet","Equipped"):s("Ausrüsten","Equip")}):b.jsx("span",{className:"np-chip",children:s(`Ab ${h.xp} XP`,`From ${h.xp} XP`)}),b.jsx("small",{className:"np-muted",children:s("Ziehen zum Drehen","Drag to rotate")})]})]}),b.jsx("div",{className:"np-inv-skins",children:ea.map(g=>b.jsxs("button",{className:`${g.id===o?"on":""} ${e.xp>=g.xp?"":"locked"}`,style:{"--tc":Hh[g.tier]},onClick:()=>c(g.id),children:[b.jsx("b",{children:i==="en"?g.en:g.name}),b.jsx("small",{children:e.xp>=g.xp?i==="en"?Vh[g.tier]:g.tier:`${g.xp} XP`})]},g.id))})]}),b.jsxs("div",{className:"np-inv-extra",children:[b.jsxs("div",{children:[b.jsx("div",{className:"np-kicker",children:s("Messer","Knife")}),b.jsx("div",{className:"np-seg",children:ud.map(g=>b.jsxs("button",{className:e.knife===g.id?"on":"",disabled:e.xp<g.xp,onClick:()=>t({...e,knife:g.id}),children:[i==="en"?g.en:g.name,b.jsx("small",{children:e.xp<g.xp?`${g.xp} XP`:""})]},g.id))})]}),b.jsxs("div",{children:[b.jsx("div",{className:"np-kicker",children:s("Handschuhe","Gloves")}),b.jsx("div",{className:"np-seg",children:dd.map(g=>b.jsxs("button",{className:e.glove===g.id?"on":"",disabled:e.xp<g.xp,onClick:()=>t({...e,glove:g.id}),children:[i==="en"?g.en:g.name,b.jsx("small",{children:e.xp<g.xp?`${g.xp} XP`:""})]},g.id))})]})]}),b.jsxs("footer",{children:[b.jsx("span",{className:"np-muted",children:s("XP gibt es für jedes Match: Treffer, Runden, Siege. Alles bleibt auf diesem Gerät.","XP comes from every match: kills, rounds, wins. Everything stays on this device.")}),b.jsx("button",{className:"np-btn primary",onClick:n,children:s("Fertig","Done")})]})]})})}function tM({eng:s,s:e,onBuy:t,onScore:n,onPause:i,h:r}){const a=Oe.useRef(null),o=Oe.useRef(null),[c,l]=Oe.useState(null),u=()=>{var p;return(p=s.current)==null?void 0:p.touch},d=(p,g)=>{const m=s.current;if(!m)return;const x=.0042*e.sens*(m.isScoped()?.4:1);m.yaw-=p*x,m.pitch=Math.max(-1.5,Math.min(1.5,m.pitch-g*x*(e.invertY?-1:1))),m.mdx+=p*.6,m.mdy+=g*.6},h=(p,g,m,x)=>b.jsx("button",{className:`np-tb ${g}`,onPointerDown:_=>{var y,M,E;_.preventDefault(),(M=(y=_.target).setPointerCapture)==null||M.call(y,_.pointerId),(E=s.current)==null||E.ensureAudio(),m()},onPointerUp:()=>x==null?void 0:x(),onPointerCancel:()=>x==null?void 0:x(),children:p}),f=p=>[()=>{const g=u();g&&(g[p]=!0)},()=>{const g=u();g&&(g[p]=!1)}];return b.jsxs("div",{className:"np-touchui",children:[b.jsx("div",{className:"np-stick-zone",onPointerDown:p=>{var g;a.current={id:p.pointerId,x:p.clientX,y:p.clientY},p.target.setPointerCapture(p.pointerId),l({x:p.clientX,y:p.clientY,bx:p.clientX,by:p.clientY}),(g=s.current)==null||g.ensureAudio()},onPointerMove:p=>{const g=a.current;if(!g||g.id!==p.pointerId)return;let m=p.clientX-g.x,x=p.clientY-g.y;const _=Math.hypot(m,x),y=56;_>y&&(m*=y/_,x*=y/_);const M=u();M&&(M.mx=m/y,M.my=x/y),l({x:g.x+m,y:g.y+x,bx:g.x,by:g.y})},onPointerUp:()=>{a.current=null;const p=u();p&&(p.mx=0,p.my=0),l(null)},onPointerCancel:()=>{a.current=null;const p=u();p&&(p.mx=0,p.my=0),l(null)},children:c?b.jsxs(b.Fragment,{children:[b.jsx("i",{className:"np-stick-base",style:{left:c.bx,top:c.by}}),b.jsx("i",{className:"np-stick-knob",style:{left:c.x,top:c.y}})]}):b.jsx("span",{className:"np-stick-hint",children:"⇆"})}),b.jsx("div",{className:"np-look-zone",onPointerDown:p=>{o.current={id:p.pointerId,x:p.clientX,y:p.clientY},p.target.setPointerCapture(p.pointerId)},onPointerMove:p=>{const g=o.current;!g||g.id!==p.pointerId||(d(p.clientX-g.x,p.clientY-g.y),g.x=p.clientX,g.y=p.clientY)},onPointerUp:()=>{o.current=null},onPointerCancel:()=>{o.current=null}}),b.jsxs("div",{className:"np-tbtns",children:[b.jsx(nM,{eng:s,lookMove:d}),h("◎","alt",...f("alt")),h("⤒","jump",...f("jump")),h("⤓","crouch",...f("crouch")),h("R","reload",...f("reload")),h("E","use",...f("use")),h("⇄","swap",()=>{const p=s.current,g=p==null?void 0:p.me;if(!p||!g)return;const m=[1,2,3,4,5].filter(x=>x===1?!!g.primary:x===2?!!g.secondary:x===4?g.nades.length>0:x===5?g.resonator:!0);p.pendingSlot=m[(m.indexOf(g.slot)+1)%m.length],p.pendingSlot===4&&g.nades.length&&(g.input.nade=g.nades[0])})]}),b.jsxs("div",{className:"np-tmenu",children:[r.canBuy&&r.mode!=="train"&&h("Kauf","sm",t),h("Tab","sm",()=>n(!0),()=>n(!1)),h("❚❚","sm",i)]})]})}function nM({eng:s,lookMove:e}){const t=Oe.useRef(null);return b.jsx("button",{className:"np-tb fire",onPointerDown:n=>{var r,a;n.preventDefault(),t.current={id:n.pointerId,x:n.clientX,y:n.clientY},n.target.setPointerCapture(n.pointerId);const i=(r=s.current)==null?void 0:r.touch;i&&(i.fire=!0),(a=s.current)==null||a.ensureAudio()},onPointerMove:n=>{const i=t.current;!i||i.id!==n.pointerId||(e(n.clientX-i.x,n.clientY-i.y),i.x=n.clientX,i.y=n.clientY)},onPointerUp:()=>{var i;t.current=null;const n=(i=s.current)==null?void 0:i.touch;n&&(n.fire=!1)},onPointerCancel:()=>{var i;t.current=null;const n=(i=s.current)==null?void 0:i.touch;n&&(n.fire=!1)},children:"✦"})}export{aM as default};
