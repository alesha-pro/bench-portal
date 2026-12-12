(function(){"use strict";const Mt="srgb",Yi="srgb-linear",$i="linear",ii="srgb";class ds{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const s=this._listeners;s[t]===void 0&&(s[t]=[]),s[t].indexOf(e)===-1&&s[t].push(e)}hasEventListener(t,e){const s=this._listeners;return s===void 0?!1:s[t]!==void 0&&s[t].indexOf(e)!==-1}removeEventListener(t,e){const s=this._listeners;if(s===void 0)return;const i=s[t];if(i!==void 0){const n=i.indexOf(e);n!==-1&&i.splice(n,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const s=e[t.type];if(s!==void 0){t.target=this;const i=s.slice(0);for(let n=0,r=i.length;n<r;n++)i[n].call(this,t);t.target=null}}}const ft=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],hr=Math.PI/180;function Ht(){const c=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,s=Math.random()*4294967295|0;return(ft[c&255]+ft[c>>8&255]+ft[c>>16&255]+ft[c>>24&255]+"-"+ft[t&255]+ft[t>>8&255]+"-"+ft[t>>16&15|64]+ft[t>>24&255]+"-"+ft[e&63|128]+ft[e>>8&255]+"-"+ft[e>>16&255]+ft[e>>24&255]+ft[s&255]+ft[s>>8&255]+ft[s>>16&255]+ft[s>>24&255]).toLowerCase()}function q(c,t,e){return Math.max(t,Math.min(e,c))}function ur(c,t){return(c%t+t)%t}function ni(c,t,e){return(1-e)*c+e*t}function Dt(c,t){switch(t.constructor){case Float32Array:return c;case Uint32Array:return c/4294967295;case Uint16Array:return c/65535;case Uint8Array:return c/255;case Int32Array:return Math.max(c/2147483647,-1);case Int16Array:return Math.max(c/32767,-1);case Int8Array:return Math.max(c/127,-1);default:throw new Error("Invalid component type.")}}function j(c,t){switch(t.constructor){case Float32Array:return c;case Uint32Array:return Math.round(c*4294967295);case Uint16Array:return Math.round(c*65535);case Uint8Array:return Math.round(c*255);case Int32Array:return Math.round(c*2147483647);case Int16Array:return Math.round(c*32767);case Int8Array:return Math.round(c*127);default:throw new Error("Invalid component type.")}}class P{constructor(t=0,e=0){P.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,s=this.y,i=t.elements;return this.x=i[0]*e+i[3]*s+i[6],this.y=i[1]*e+i[4]*s+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=q(this.x,t.x,e.x),this.y=q(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=q(this.x,t,e),this.y=q(this.y,t,e),this}clampLength(t,e){const s=this.length();return this.divideScalar(s||1).multiplyScalar(q(s,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const s=this.dot(t)/e;return Math.acos(q(s,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,s=this.y-t.y;return e*e+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,s){return this.x=t.x+(e.x-t.x)*s,this.y=t.y+(e.y-t.y)*s,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const s=Math.cos(e),i=Math.sin(e),n=this.x-t.x,r=this.y-t.y;return this.x=n*s-r*i+t.x,this.y=n*i+r*s+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class pe{constructor(t=0,e=0,s=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=s,this._w=i}static slerpFlat(t,e,s,i,n,r,o){let a=s[i+0],l=s[i+1],u=s[i+2],h=s[i+3];const f=n[r+0],d=n[r+1],p=n[r+2],m=n[r+3];if(o===0){t[e+0]=a,t[e+1]=l,t[e+2]=u,t[e+3]=h;return}if(o===1){t[e+0]=f,t[e+1]=d,t[e+2]=p,t[e+3]=m;return}if(h!==m||a!==f||l!==d||u!==p){let g=1-o;const y=a*f+l*d+u*p+h*m,M=y>=0?1:-1,b=1-y*y;if(b>Number.EPSILON){const S=Math.sqrt(b),k=Math.atan2(S,y*M);g=Math.sin(g*k)/S,o=Math.sin(o*k)/S}const w=o*M;if(a=a*g+f*w,l=l*g+d*w,u=u*g+p*w,h=h*g+m*w,g===1-o){const S=1/Math.sqrt(a*a+l*l+u*u+h*h);a*=S,l*=S,u*=S,h*=S}}t[e]=a,t[e+1]=l,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,s,i,n,r){const o=s[i],a=s[i+1],l=s[i+2],u=s[i+3],h=n[r],f=n[r+1],d=n[r+2],p=n[r+3];return t[e]=o*p+u*h+a*d-l*f,t[e+1]=a*p+u*f+l*h-o*d,t[e+2]=l*p+u*d+o*f-a*h,t[e+3]=u*p-o*h-a*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,s,i){return this._x=t,this._y=e,this._z=s,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const s=t._x,i=t._y,n=t._z,r=t._order,o=Math.cos,a=Math.sin,l=o(s/2),u=o(i/2),h=o(n/2),f=a(s/2),d=a(i/2),p=a(n/2);switch(r){case"XYZ":this._x=f*u*h+l*d*p,this._y=l*d*h-f*u*p,this._z=l*u*p+f*d*h,this._w=l*u*h-f*d*p;break;case"YXZ":this._x=f*u*h+l*d*p,this._y=l*d*h-f*u*p,this._z=l*u*p-f*d*h,this._w=l*u*h+f*d*p;break;case"ZXY":this._x=f*u*h-l*d*p,this._y=l*d*h+f*u*p,this._z=l*u*p+f*d*h,this._w=l*u*h-f*d*p;break;case"ZYX":this._x=f*u*h-l*d*p,this._y=l*d*h+f*u*p,this._z=l*u*p-f*d*h,this._w=l*u*h+f*d*p;break;case"YZX":this._x=f*u*h+l*d*p,this._y=l*d*h+f*u*p,this._z=l*u*p-f*d*h,this._w=l*u*h-f*d*p;break;case"XZY":this._x=f*u*h-l*d*p,this._y=l*d*h-f*u*p,this._z=l*u*p+f*d*h,this._w=l*u*h+f*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const s=e/2,i=Math.sin(s);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(s),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,s=e[0],i=e[4],n=e[8],r=e[1],o=e[5],a=e[9],l=e[2],u=e[6],h=e[10],f=s+o+h;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-a)*d,this._y=(n-l)*d,this._z=(r-i)*d}else if(s>o&&s>h){const d=2*Math.sqrt(1+s-o-h);this._w=(u-a)/d,this._x=.25*d,this._y=(i+r)/d,this._z=(n+l)/d}else if(o>h){const d=2*Math.sqrt(1+o-s-h);this._w=(n-l)/d,this._x=(i+r)/d,this._y=.25*d,this._z=(a+u)/d}else{const d=2*Math.sqrt(1+h-s-o);this._w=(r-i)/d,this._x=(n+l)/d,this._y=(a+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let s=t.dot(e)+1;return s<1e-8?(s=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=s):(this._x=0,this._y=-t.z,this._z=t.y,this._w=s)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=s),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(q(this.dot(t),-1,1)))}rotateTowards(t,e){const s=this.angleTo(t);if(s===0)return this;const i=Math.min(1,e/s);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const s=t._x,i=t._y,n=t._z,r=t._w,o=e._x,a=e._y,l=e._z,u=e._w;return this._x=s*u+r*o+i*l-n*a,this._y=i*u+r*a+n*o-s*l,this._z=n*u+r*l+s*a-i*o,this._w=r*u-s*o-i*a-n*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const s=this._x,i=this._y,n=this._z,r=this._w;let o=r*t._w+s*t._x+i*t._y+n*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=r,this._x=s,this._y=i,this._z=n,this;const a=1-o*o;if(a<=Number.EPSILON){const d=1-e;return this._w=d*r+e*this._w,this._x=d*s+e*this._x,this._y=d*i+e*this._y,this._z=d*n+e*this._z,this.normalize(),this}const l=Math.sqrt(a),u=Math.atan2(l,o),h=Math.sin((1-e)*u)/l,f=Math.sin(e*u)/l;return this._w=r*h+this._w*f,this._x=s*h+this._x*f,this._y=i*h+this._y*f,this._z=n*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,s){return this.copy(t).slerp(e,s)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),s=Math.random(),i=Math.sqrt(1-s),n=Math.sqrt(s);return this.set(i*Math.sin(t),i*Math.cos(t),n*Math.sin(e),n*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class z{constructor(t=0,e=0,s=0){z.prototype.isVector3=!0,this.x=t,this.y=e,this.z=s}set(t,e,s){return s===void 0&&(s=this.z),this.x=t,this.y=e,this.z=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Qi.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Qi.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,s=this.y,i=this.z,n=t.elements;return this.x=n[0]*e+n[3]*s+n[6]*i,this.y=n[1]*e+n[4]*s+n[7]*i,this.z=n[2]*e+n[5]*s+n[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,s=this.y,i=this.z,n=t.elements,r=1/(n[3]*e+n[7]*s+n[11]*i+n[15]);return this.x=(n[0]*e+n[4]*s+n[8]*i+n[12])*r,this.y=(n[1]*e+n[5]*s+n[9]*i+n[13])*r,this.z=(n[2]*e+n[6]*s+n[10]*i+n[14])*r,this}applyQuaternion(t){const e=this.x,s=this.y,i=this.z,n=t.x,r=t.y,o=t.z,a=t.w,l=2*(r*i-o*s),u=2*(o*e-n*i),h=2*(n*s-r*e);return this.x=e+a*l+r*h-o*u,this.y=s+a*u+o*l-n*h,this.z=i+a*h+n*u-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,s=this.y,i=this.z,n=t.elements;return this.x=n[0]*e+n[4]*s+n[8]*i,this.y=n[1]*e+n[5]*s+n[9]*i,this.z=n[2]*e+n[6]*s+n[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=q(this.x,t.x,e.x),this.y=q(this.y,t.y,e.y),this.z=q(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=q(this.x,t,e),this.y=q(this.y,t,e),this.z=q(this.z,t,e),this}clampLength(t,e){const s=this.length();return this.divideScalar(s||1).multiplyScalar(q(s,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,s){return this.x=t.x+(e.x-t.x)*s,this.y=t.y+(e.y-t.y)*s,this.z=t.z+(e.z-t.z)*s,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const s=t.x,i=t.y,n=t.z,r=e.x,o=e.y,a=e.z;return this.x=i*a-n*o,this.y=n*r-s*a,this.z=s*o-i*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const s=t.dot(this)/e;return this.copy(t).multiplyScalar(s)}projectOnPlane(t){return ri.copy(this).projectOnVector(t),this.sub(ri)}reflect(t){return this.sub(ri.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const s=this.dot(t)/e;return Math.acos(q(s,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,s=this.y-t.y,i=this.z-t.z;return e*e+s*s+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,s){const i=Math.sin(e)*t;return this.x=i*Math.sin(s),this.y=Math.cos(e)*t,this.z=i*Math.cos(s),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,s){return this.x=t*Math.sin(e),this.y=s,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),s=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=s,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,s=Math.sqrt(1-e*e);return this.x=s*Math.cos(t),this.y=e,this.z=s*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ri=new z,Qi=new pe;class Tt{constructor(t,e,s,i,n,r,o,a,l){Tt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,s,i,n,r,o,a,l)}set(t,e,s,i,n,r,o,a,l){const u=this.elements;return u[0]=t,u[1]=i,u[2]=o,u[3]=e,u[4]=n,u[5]=a,u[6]=s,u[7]=r,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,s=t.elements;return e[0]=s[0],e[1]=s[1],e[2]=s[2],e[3]=s[3],e[4]=s[4],e[5]=s[5],e[6]=s[6],e[7]=s[7],e[8]=s[8],this}extractBasis(t,e,s){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),s.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const s=t.elements,i=e.elements,n=this.elements,r=s[0],o=s[3],a=s[6],l=s[1],u=s[4],h=s[7],f=s[2],d=s[5],p=s[8],m=i[0],g=i[3],y=i[6],M=i[1],b=i[4],w=i[7],S=i[2],k=i[5],A=i[8];return n[0]=r*m+o*M+a*S,n[3]=r*g+o*b+a*k,n[6]=r*y+o*w+a*A,n[1]=l*m+u*M+h*S,n[4]=l*g+u*b+h*k,n[7]=l*y+u*w+h*A,n[2]=f*m+d*M+p*S,n[5]=f*g+d*b+p*k,n[8]=f*y+d*w+p*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],s=t[1],i=t[2],n=t[3],r=t[4],o=t[5],a=t[6],l=t[7],u=t[8];return e*r*u-e*o*l-s*n*u+s*o*a+i*n*l-i*r*a}invert(){const t=this.elements,e=t[0],s=t[1],i=t[2],n=t[3],r=t[4],o=t[5],a=t[6],l=t[7],u=t[8],h=u*r-o*l,f=o*a-u*n,d=l*n-r*a,p=e*h+s*f+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const m=1/p;return t[0]=h*m,t[1]=(i*l-u*s)*m,t[2]=(o*s-i*r)*m,t[3]=f*m,t[4]=(u*e-i*a)*m,t[5]=(i*n-o*e)*m,t[6]=d*m,t[7]=(s*a-l*e)*m,t[8]=(r*e-s*n)*m,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,s,i,n,r,o){const a=Math.cos(n),l=Math.sin(n);return this.set(s*a,s*l,-s*(a*r+l*o)+r+t,-i*l,i*a,-i*(-l*r+a*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(oi.makeScale(t,e)),this}rotate(t){return this.premultiply(oi.makeRotation(-t)),this}translate(t,e){return this.premultiply(oi.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),s=Math.sin(t);return this.set(e,-s,0,s,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,s=t.elements;for(let i=0;i<9;i++)if(e[i]!==s[i])return!1;return!0}fromArray(t,e=0){for(let s=0;s<9;s++)this.elements[s]=t[s+e];return this}toArray(t=[],e=0){const s=this.elements;return t[e]=s[0],t[e+1]=s[1],t[e+2]=s[2],t[e+3]=s[3],t[e+4]=s[4],t[e+5]=s[5],t[e+6]=s[6],t[e+7]=s[7],t[e+8]=s[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const oi=new Tt;function fr(c){for(let t=c.length-1;t>=0;--t)if(c[t]>=65535)return!0;return!1}function Ki(c){return document.createElementNS("http://www.w3.org/1999/xhtml",c)}const tn={};function en(c){c in tn||(tn[c]=!0,console.warn(c))}const sn=new Tt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),nn=new Tt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function dr(){const c={enabled:!0,workingColorSpace:Yi,spaces:{},convert:function(i,n,r){return this.enabled===!1||n===r||!n||!r||(this.spaces[n].transfer===ii&&(i.r=Gt(i.r),i.g=Gt(i.g),i.b=Gt(i.b)),this.spaces[n].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[n].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===ii&&(i.r=ze(i.r),i.g=ze(i.g),i.b=ze(i.b))),i},workingToColorSpace:function(i,n){return this.convert(i,this.workingColorSpace,n)},colorSpaceToWorking:function(i,n){return this.convert(i,n,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===""?$i:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,n=this.workingColorSpace){return i.fromArray(this.spaces[n].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,n,r){return i.copy(this.spaces[n].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,n){return en("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),c.workingToColorSpace(i,n)},toWorkingColorSpace:function(i,n){return en("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),c.colorSpaceToWorking(i,n)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],s=[.3127,.329];return c.define({[Yi]:{primaries:t,whitePoint:s,transfer:$i,toXYZ:sn,fromXYZ:nn,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Mt},outputColorSpaceConfig:{drawingBufferColorSpace:Mt}},[Mt]:{primaries:t,whitePoint:s,transfer:ii,toXYZ:sn,fromXYZ:nn,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Mt}}}),c}const Ct=dr();function Gt(c){return c<.04045?c*.0773993808:Math.pow(c*.9478672986+.0521327014,2.4)}function ze(c){return c<.0031308?c*12.92:1.055*Math.pow(c,.41666)-.055}let Se;class pr{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let s;if(t instanceof HTMLCanvasElement)s=t;else{Se===void 0&&(Se=Ki("canvas")),Se.width=t.width,Se.height=t.height;const i=Se.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),s=Se}return s.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Ki("canvas");e.width=t.width,e.height=t.height;const s=e.getContext("2d");s.drawImage(t,0,0,t.width,t.height);const i=s.getImageData(0,0,t.width,t.height),n=i.data;for(let r=0;r<n.length;r++)n[r]=Gt(n[r]/255)*255;return s.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let s=0;s<e.length;s++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[s]=Math.floor(Gt(e[s]/255)*255):e[s]=Gt(e[s]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let mr=0;class xr{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:mr++}),this.uuid=Ht(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const s={uuid:this.uuid,url:""},i=this.data;if(i!==null){let n;if(Array.isArray(i)){n=[];for(let r=0,o=i.length;r<o;r++)i[r].isDataTexture?n.push(ai(i[r].image)):n.push(ai(i[r]))}else n=ai(i);s.url=n}return e||(t.images[this.uuid]=s),s}}function ai(c){return typeof HTMLImageElement<"u"&&c instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&c instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&c instanceof ImageBitmap?pr.getDataURL(c):c.data?{data:Array.from(c.data),width:c.width,height:c.height,type:c.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let gr=0;const li=new z;class Vt extends ds{constructor(t=Vt.DEFAULT_IMAGE,e=Vt.DEFAULT_MAPPING,s=1001,i=1001,n=1006,r=1008,o=1023,a=1009,l=Vt.DEFAULT_ANISOTROPY,u=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:gr++}),this.uuid=Ht(),this.name="",this.source=new xr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=s,this.wrapT=i,this.magFilter=n,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=a,this.offset=new P(0,0),this.repeat=new P(1,1),this.center=new P(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Tt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(li).x}get height(){return this.source.getSize(li).y}get depth(){return this.source.getSize(li).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const s=t[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}i&&s&&i.isVector2&&s.isVector2||i&&s&&i.isVector3&&s.isVector3||i&&s&&i.isMatrix3&&s.isMatrix3?i.copy(s):this[e]=s}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const s={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(s.userData=this.userData),e||(t.textures[this.uuid]=s),s}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==300)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case 1e3:t.x=t.x-Math.floor(t.x);break;case 1001:t.x=t.x<0?0:1;break;case 1002:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case 1e3:t.y=t.y-Math.floor(t.y);break;case 1001:t.y=t.y<0?0:1;break;case 1002:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Vt.DEFAULT_IMAGE=null,Vt.DEFAULT_MAPPING=300,Vt.DEFAULT_ANISOTROPY=1;class je{constructor(t=0,e=0,s=0,i=1){je.prototype.isVector4=!0,this.x=t,this.y=e,this.z=s,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,s,i){return this.x=t,this.y=e,this.z=s,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,s=this.y,i=this.z,n=this.w,r=t.elements;return this.x=r[0]*e+r[4]*s+r[8]*i+r[12]*n,this.y=r[1]*e+r[5]*s+r[9]*i+r[13]*n,this.z=r[2]*e+r[6]*s+r[10]*i+r[14]*n,this.w=r[3]*e+r[7]*s+r[11]*i+r[15]*n,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,s,i,n;const a=t.elements,l=a[0],u=a[4],h=a[8],f=a[1],d=a[5],p=a[9],m=a[2],g=a[6],y=a[10];if(Math.abs(u-f)<.01&&Math.abs(h-m)<.01&&Math.abs(p-g)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+m)<.1&&Math.abs(p+g)<.1&&Math.abs(l+d+y-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(l+1)/2,w=(d+1)/2,S=(y+1)/2,k=(u+f)/4,A=(h+m)/4,_=(p+g)/4;return b>w&&b>S?b<.01?(s=0,i=.707106781,n=.707106781):(s=Math.sqrt(b),i=k/s,n=A/s):w>S?w<.01?(s=.707106781,i=0,n=.707106781):(i=Math.sqrt(w),s=k/i,n=_/i):S<.01?(s=.707106781,i=.707106781,n=0):(n=Math.sqrt(S),s=A/n,i=_/n),this.set(s,i,n,e),this}let M=Math.sqrt((g-p)*(g-p)+(h-m)*(h-m)+(f-u)*(f-u));return Math.abs(M)<.001&&(M=1),this.x=(g-p)/M,this.y=(h-m)/M,this.z=(f-u)/M,this.w=Math.acos((l+d+y-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=q(this.x,t.x,e.x),this.y=q(this.y,t.y,e.y),this.z=q(this.z,t.z,e.z),this.w=q(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=q(this.x,t,e),this.y=q(this.y,t,e),this.z=q(this.z,t,e),this.w=q(this.w,t,e),this}clampLength(t,e){const s=this.length();return this.divideScalar(s||1).multiplyScalar(q(s,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,s){return this.x=t.x+(e.x-t.x)*s,this.y=t.y+(e.y-t.y)*s,this.z=t.z+(e.z-t.z)*s,this.w=t.w+(e.w-t.w)*s,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class yr extends Vt{constructor(t=null,e=1,s=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:s,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class me{constructor(t=new z(1/0,1/0,1/0),e=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,s=t.length;e<s;e+=3)this.expandByPoint(Ft.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,s=t.count;e<s;e++)this.expandByPoint(Ft.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,s=t.length;e<s;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const s=Ft.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(s),this.max.copy(t).add(s),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const s=t.geometry;if(s!==void 0){const n=s.getAttribute("position");if(e===!0&&n!==void 0&&t.isInstancedMesh!==!0)for(let r=0,o=n.count;r<o;r++)t.isMesh===!0?t.getVertexPosition(r,Ft):Ft.fromBufferAttribute(n,r),Ft.applyMatrix4(t.matrixWorld),this.expandByPoint(Ft);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ps.copy(t.boundingBox)):(s.boundingBox===null&&s.computeBoundingBox(),ps.copy(s.boundingBox)),ps.applyMatrix4(t.matrixWorld),this.union(ps)}const i=t.children;for(let n=0,r=i.length;n<r;n++)this.expandByObject(i[n],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ft),Ft.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,s;return t.normal.x>0?(e=t.normal.x*this.min.x,s=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,s=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,s+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,s+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,s+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,s+=t.normal.z*this.min.z),e<=-t.constant&&s>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Je),ms.subVectors(this.max,Je),ke.subVectors(t.a,Je),Ae.subVectors(t.b,Je),_e.subVectors(t.c,Je),ne.subVectors(Ae,ke),re.subVectors(_e,Ae),xe.subVectors(ke,_e);let e=[0,-ne.z,ne.y,0,-re.z,re.y,0,-xe.z,xe.y,ne.z,0,-ne.x,re.z,0,-re.x,xe.z,0,-xe.x,-ne.y,ne.x,0,-re.y,re.x,0,-xe.y,xe.x,0];return!ci(e,ke,Ae,_e,ms)||(e=[1,0,0,0,1,0,0,0,1],!ci(e,ke,Ae,_e,ms))?!1:(xs.crossVectors(ne,re),e=[xs.x,xs.y,xs.z],ci(e,ke,Ae,_e,ms))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ft).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ft).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Xt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Xt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Xt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Xt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Xt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Xt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Xt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Xt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Xt),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Xt=[new z,new z,new z,new z,new z,new z,new z,new z],Ft=new z,ps=new me,ke=new z,Ae=new z,_e=new z,ne=new z,re=new z,xe=new z,Je=new z,ms=new z,xs=new z,ge=new z;function ci(c,t,e,s,i){for(let n=0,r=c.length-3;n<=r;n+=3){ge.fromArray(c,n);const o=i.x*Math.abs(ge.x)+i.y*Math.abs(ge.y)+i.z*Math.abs(ge.z),a=t.dot(ge),l=e.dot(ge),u=s.dot(ge);if(Math.max(-Math.max(a,l,u),Math.min(a,l,u))>o)return!1}return!0}const br=new me,He=new z,hi=new z;class Te{constructor(t=new z,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const s=this.center;e!==void 0?s.copy(e):br.setFromPoints(t).getCenter(s);let i=0;for(let n=0,r=t.length;n<r;n++)i=Math.max(i,s.distanceToSquared(t[n]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const s=this.center.distanceToSquared(t);return e.copy(t),s>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;He.subVectors(t,this.center);const e=He.lengthSq();if(e>this.radius*this.radius){const s=Math.sqrt(e),i=(s-this.radius)*.5;this.center.addScaledVector(He,i/s),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(hi.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(He.copy(t.center).add(hi)),this.expandByPoint(He.copy(t.center).sub(hi))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}const Zt=new z,ui=new z,gs=new z,oe=new z,fi=new z,ys=new z,di=new z;class pi{constructor(t=new z,e=new z(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Zt)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const s=e.dot(this.direction);return s<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,s)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Zt.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Zt.copy(this.origin).addScaledVector(this.direction,e),Zt.distanceToSquared(t))}distanceSqToSegment(t,e,s,i){ui.copy(t).add(e).multiplyScalar(.5),gs.copy(e).sub(t).normalize(),oe.copy(this.origin).sub(ui);const n=t.distanceTo(e)*.5,r=-this.direction.dot(gs),o=oe.dot(this.direction),a=-oe.dot(gs),l=oe.lengthSq(),u=Math.abs(1-r*r);let h,f,d,p;if(u>0)if(h=r*a-o,f=r*o-a,p=n*u,h>=0)if(f>=-p)if(f<=p){const m=1/u;h*=m,f*=m,d=h*(h+r*f+2*o)+f*(r*h+f+2*a)+l}else f=n,h=Math.max(0,-(r*f+o)),d=-h*h+f*(f+2*a)+l;else f=-n,h=Math.max(0,-(r*f+o)),d=-h*h+f*(f+2*a)+l;else f<=-p?(h=Math.max(0,-(-r*n+o)),f=h>0?-n:Math.min(Math.max(-n,-a),n),d=-h*h+f*(f+2*a)+l):f<=p?(h=0,f=Math.min(Math.max(-n,-a),n),d=f*(f+2*a)+l):(h=Math.max(0,-(r*n+o)),f=h>0?n:Math.min(Math.max(-n,-a),n),d=-h*h+f*(f+2*a)+l);else f=r>0?-n:n,h=Math.max(0,-(r*f+o)),d=-h*h+f*(f+2*a)+l;return s&&s.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(ui).addScaledVector(gs,f),d}intersectSphere(t,e){Zt.subVectors(t.center,this.origin);const s=Zt.dot(this.direction),i=Zt.dot(Zt)-s*s,n=t.radius*t.radius;if(i>n)return null;const r=Math.sqrt(n-i),o=s-r,a=s+r;return a<0?null:o<0?this.at(a,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const s=-(this.origin.dot(t.normal)+t.constant)/e;return s>=0?s:null}intersectPlane(t,e){const s=this.distanceToPlane(t);return s===null?null:this.at(s,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let s,i,n,r,o,a;const l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return l>=0?(s=(t.min.x-f.x)*l,i=(t.max.x-f.x)*l):(s=(t.max.x-f.x)*l,i=(t.min.x-f.x)*l),u>=0?(n=(t.min.y-f.y)*u,r=(t.max.y-f.y)*u):(n=(t.max.y-f.y)*u,r=(t.min.y-f.y)*u),s>r||n>i||((n>s||isNaN(s))&&(s=n),(r<i||isNaN(i))&&(i=r),h>=0?(o=(t.min.z-f.z)*h,a=(t.max.z-f.z)*h):(o=(t.max.z-f.z)*h,a=(t.min.z-f.z)*h),s>a||o>i)||((o>s||s!==s)&&(s=o),(a<i||i!==i)&&(i=a),i<0)?null:this.at(s>=0?s:i,e)}intersectsBox(t){return this.intersectBox(t,Zt)!==null}intersectTriangle(t,e,s,i,n){fi.subVectors(e,t),ys.subVectors(s,t),di.crossVectors(fi,ys);let r=this.direction.dot(di),o;if(r>0){if(i)return null;o=1}else if(r<0)o=-1,r=-r;else return null;oe.subVectors(this.origin,t);const a=o*this.direction.dot(ys.crossVectors(oe,ys));if(a<0)return null;const l=o*this.direction.dot(fi.cross(oe));if(l<0||a+l>r)return null;const u=-o*oe.dot(di);return u<0?null:this.at(u/r,n)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class X{constructor(t,e,s,i,n,r,o,a,l,u,h,f,d,p,m,g){X.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,s,i,n,r,o,a,l,u,h,f,d,p,m,g)}set(t,e,s,i,n,r,o,a,l,u,h,f,d,p,m,g){const y=this.elements;return y[0]=t,y[4]=e,y[8]=s,y[12]=i,y[1]=n,y[5]=r,y[9]=o,y[13]=a,y[2]=l,y[6]=u,y[10]=h,y[14]=f,y[3]=d,y[7]=p,y[11]=m,y[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new X().fromArray(this.elements)}copy(t){const e=this.elements,s=t.elements;return e[0]=s[0],e[1]=s[1],e[2]=s[2],e[3]=s[3],e[4]=s[4],e[5]=s[5],e[6]=s[6],e[7]=s[7],e[8]=s[8],e[9]=s[9],e[10]=s[10],e[11]=s[11],e[12]=s[12],e[13]=s[13],e[14]=s[14],e[15]=s[15],this}copyPosition(t){const e=this.elements,s=t.elements;return e[12]=s[12],e[13]=s[13],e[14]=s[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,s){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),s.setFromMatrixColumn(this,2),this}makeBasis(t,e,s){return this.set(t.x,e.x,s.x,0,t.y,e.y,s.y,0,t.z,e.z,s.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,s=t.elements,i=1/Ce.setFromMatrixColumn(t,0).length(),n=1/Ce.setFromMatrixColumn(t,1).length(),r=1/Ce.setFromMatrixColumn(t,2).length();return e[0]=s[0]*i,e[1]=s[1]*i,e[2]=s[2]*i,e[3]=0,e[4]=s[4]*n,e[5]=s[5]*n,e[6]=s[6]*n,e[7]=0,e[8]=s[8]*r,e[9]=s[9]*r,e[10]=s[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,s=t.x,i=t.y,n=t.z,r=Math.cos(s),o=Math.sin(s),a=Math.cos(i),l=Math.sin(i),u=Math.cos(n),h=Math.sin(n);if(t.order==="XYZ"){const f=r*u,d=r*h,p=o*u,m=o*h;e[0]=a*u,e[4]=-a*h,e[8]=l,e[1]=d+p*l,e[5]=f-m*l,e[9]=-o*a,e[2]=m-f*l,e[6]=p+d*l,e[10]=r*a}else if(t.order==="YXZ"){const f=a*u,d=a*h,p=l*u,m=l*h;e[0]=f+m*o,e[4]=p*o-d,e[8]=r*l,e[1]=r*h,e[5]=r*u,e[9]=-o,e[2]=d*o-p,e[6]=m+f*o,e[10]=r*a}else if(t.order==="ZXY"){const f=a*u,d=a*h,p=l*u,m=l*h;e[0]=f-m*o,e[4]=-r*h,e[8]=p+d*o,e[1]=d+p*o,e[5]=r*u,e[9]=m-f*o,e[2]=-r*l,e[6]=o,e[10]=r*a}else if(t.order==="ZYX"){const f=r*u,d=r*h,p=o*u,m=o*h;e[0]=a*u,e[4]=p*l-d,e[8]=f*l+m,e[1]=a*h,e[5]=m*l+f,e[9]=d*l-p,e[2]=-l,e[6]=o*a,e[10]=r*a}else if(t.order==="YZX"){const f=r*a,d=r*l,p=o*a,m=o*l;e[0]=a*u,e[4]=m-f*h,e[8]=p*h+d,e[1]=h,e[5]=r*u,e[9]=-o*u,e[2]=-l*u,e[6]=d*h+p,e[10]=f-m*h}else if(t.order==="XZY"){const f=r*a,d=r*l,p=o*a,m=o*l;e[0]=a*u,e[4]=-h,e[8]=l*u,e[1]=f*h+m,e[5]=r*u,e[9]=d*h-p,e[2]=p*h-d,e[6]=o*u,e[10]=m*h+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(vr,t,wr)}lookAt(t,e,s){const i=this.elements;return gt.subVectors(t,e),gt.lengthSq()===0&&(gt.z=1),gt.normalize(),ae.crossVectors(s,gt),ae.lengthSq()===0&&(Math.abs(s.z)===1?gt.x+=1e-4:gt.z+=1e-4,gt.normalize(),ae.crossVectors(s,gt)),ae.normalize(),bs.crossVectors(gt,ae),i[0]=ae.x,i[4]=bs.x,i[8]=gt.x,i[1]=ae.y,i[5]=bs.y,i[9]=gt.y,i[2]=ae.z,i[6]=bs.z,i[10]=gt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const s=t.elements,i=e.elements,n=this.elements,r=s[0],o=s[4],a=s[8],l=s[12],u=s[1],h=s[5],f=s[9],d=s[13],p=s[2],m=s[6],g=s[10],y=s[14],M=s[3],b=s[7],w=s[11],S=s[15],k=i[0],A=i[4],_=i[8],E=i[12],N=i[1],O=i[5],W=i[9],U=i[13],G=i[2],J=i[6],at=i[10],ut=i[14],Lt=i[3],tt=i[7],ot=i[11],et=i[15];return n[0]=r*k+o*N+a*G+l*Lt,n[4]=r*A+o*O+a*J+l*tt,n[8]=r*_+o*W+a*at+l*ot,n[12]=r*E+o*U+a*ut+l*et,n[1]=u*k+h*N+f*G+d*Lt,n[5]=u*A+h*O+f*J+d*tt,n[9]=u*_+h*W+f*at+d*ot,n[13]=u*E+h*U+f*ut+d*et,n[2]=p*k+m*N+g*G+y*Lt,n[6]=p*A+m*O+g*J+y*tt,n[10]=p*_+m*W+g*at+y*ot,n[14]=p*E+m*U+g*ut+y*et,n[3]=M*k+b*N+w*G+S*Lt,n[7]=M*A+b*O+w*J+S*tt,n[11]=M*_+b*W+w*at+S*ot,n[15]=M*E+b*U+w*ut+S*et,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],s=t[4],i=t[8],n=t[12],r=t[1],o=t[5],a=t[9],l=t[13],u=t[2],h=t[6],f=t[10],d=t[14],p=t[3],m=t[7],g=t[11],y=t[15];return p*(+n*a*h-i*l*h-n*o*f+s*l*f+i*o*d-s*a*d)+m*(+e*a*d-e*l*f+n*r*f-i*r*d+i*l*u-n*a*u)+g*(+e*l*h-e*o*d-n*r*h+s*r*d+n*o*u-s*l*u)+y*(-i*o*u-e*a*h+e*o*f+i*r*h-s*r*f+s*a*u)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,s){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=s),this}invert(){const t=this.elements,e=t[0],s=t[1],i=t[2],n=t[3],r=t[4],o=t[5],a=t[6],l=t[7],u=t[8],h=t[9],f=t[10],d=t[11],p=t[12],m=t[13],g=t[14],y=t[15],M=h*g*l-m*f*l+m*a*d-o*g*d-h*a*y+o*f*y,b=p*f*l-u*g*l-p*a*d+r*g*d+u*a*y-r*f*y,w=u*m*l-p*h*l+p*o*d-r*m*d-u*o*y+r*h*y,S=p*h*a-u*m*a-p*o*f+r*m*f+u*o*g-r*h*g,k=e*M+s*b+i*w+n*S;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/k;return t[0]=M*A,t[1]=(m*f*n-h*g*n-m*i*d+s*g*d+h*i*y-s*f*y)*A,t[2]=(o*g*n-m*a*n+m*i*l-s*g*l-o*i*y+s*a*y)*A,t[3]=(h*a*n-o*f*n-h*i*l+s*f*l+o*i*d-s*a*d)*A,t[4]=b*A,t[5]=(u*g*n-p*f*n+p*i*d-e*g*d-u*i*y+e*f*y)*A,t[6]=(p*a*n-r*g*n-p*i*l+e*g*l+r*i*y-e*a*y)*A,t[7]=(r*f*n-u*a*n+u*i*l-e*f*l-r*i*d+e*a*d)*A,t[8]=w*A,t[9]=(p*h*n-u*m*n-p*s*d+e*m*d+u*s*y-e*h*y)*A,t[10]=(r*m*n-p*o*n+p*s*l-e*m*l-r*s*y+e*o*y)*A,t[11]=(u*o*n-r*h*n-u*s*l+e*h*l+r*s*d-e*o*d)*A,t[12]=S*A,t[13]=(u*m*i-p*h*i+p*s*f-e*m*f-u*s*g+e*h*g)*A,t[14]=(p*o*i-r*m*i-p*s*a+e*m*a+r*s*g-e*o*g)*A,t[15]=(r*h*i-u*o*i+u*s*a-e*h*a-r*s*f+e*o*f)*A,this}scale(t){const e=this.elements,s=t.x,i=t.y,n=t.z;return e[0]*=s,e[4]*=i,e[8]*=n,e[1]*=s,e[5]*=i,e[9]*=n,e[2]*=s,e[6]*=i,e[10]*=n,e[3]*=s,e[7]*=i,e[11]*=n,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],s=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,s,i))}makeTranslation(t,e,s){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,s,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),s=Math.sin(t);return this.set(1,0,0,0,0,e,-s,0,0,s,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),s=Math.sin(t);return this.set(e,0,s,0,0,1,0,0,-s,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),s=Math.sin(t);return this.set(e,-s,0,0,s,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const s=Math.cos(e),i=Math.sin(e),n=1-s,r=t.x,o=t.y,a=t.z,l=n*r,u=n*o;return this.set(l*r+s,l*o-i*a,l*a+i*o,0,l*o+i*a,u*o+s,u*a-i*r,0,l*a-i*o,u*a+i*r,n*a*a+s,0,0,0,0,1),this}makeScale(t,e,s){return this.set(t,0,0,0,0,e,0,0,0,0,s,0,0,0,0,1),this}makeShear(t,e,s,i,n,r){return this.set(1,s,n,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,s){const i=this.elements,n=e._x,r=e._y,o=e._z,a=e._w,l=n+n,u=r+r,h=o+o,f=n*l,d=n*u,p=n*h,m=r*u,g=r*h,y=o*h,M=a*l,b=a*u,w=a*h,S=s.x,k=s.y,A=s.z;return i[0]=(1-(m+y))*S,i[1]=(d+w)*S,i[2]=(p-b)*S,i[3]=0,i[4]=(d-w)*k,i[5]=(1-(f+y))*k,i[6]=(g+M)*k,i[7]=0,i[8]=(p+b)*A,i[9]=(g-M)*A,i[10]=(1-(f+m))*A,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,s){const i=this.elements;let n=Ce.set(i[0],i[1],i[2]).length();const r=Ce.set(i[4],i[5],i[6]).length(),o=Ce.set(i[8],i[9],i[10]).length();this.determinant()<0&&(n=-n),t.x=i[12],t.y=i[13],t.z=i[14],Bt.copy(this);const l=1/n,u=1/r,h=1/o;return Bt.elements[0]*=l,Bt.elements[1]*=l,Bt.elements[2]*=l,Bt.elements[4]*=u,Bt.elements[5]*=u,Bt.elements[6]*=u,Bt.elements[8]*=h,Bt.elements[9]*=h,Bt.elements[10]*=h,e.setFromRotationMatrix(Bt),s.x=n,s.y=r,s.z=o,this}makePerspective(t,e,s,i,n,r,o=2e3,a=!1){const l=this.elements,u=2*n/(e-t),h=2*n/(s-i),f=(e+t)/(e-t),d=(s+i)/(s-i);let p,m;if(a)p=n/(r-n),m=r*n/(r-n);else if(o===2e3)p=-(r+n)/(r-n),m=-2*r*n/(r-n);else if(o===2001)p=-r/(r-n),m=-r*n/(r-n);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,s,i,n,r,o=2e3,a=!1){const l=this.elements,u=2/(e-t),h=2/(s-i),f=-(e+t)/(e-t),d=-(s+i)/(s-i);let p,m;if(a)p=1/(r-n),m=r/(r-n);else if(o===2e3)p=-2/(r-n),m=-(r+n)/(r-n);else if(o===2001)p=-1/(r-n),m=-n/(r-n);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=h,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=p,l[14]=m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,s=t.elements;for(let i=0;i<16;i++)if(e[i]!==s[i])return!1;return!0}fromArray(t,e=0){for(let s=0;s<16;s++)this.elements[s]=t[s+e];return this}toArray(t=[],e=0){const s=this.elements;return t[e]=s[0],t[e+1]=s[1],t[e+2]=s[2],t[e+3]=s[3],t[e+4]=s[4],t[e+5]=s[5],t[e+6]=s[6],t[e+7]=s[7],t[e+8]=s[8],t[e+9]=s[9],t[e+10]=s[10],t[e+11]=s[11],t[e+12]=s[12],t[e+13]=s[13],t[e+14]=s[14],t[e+15]=s[15],t}}const Ce=new z,Bt=new X,vr=new z(0,0,0),wr=new z(1,1,1),ae=new z,bs=new z,gt=new z,rn=new X,on=new pe;class le{constructor(t=0,e=0,s=0,i=le.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=s,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,s,i=this._order){return this._x=t,this._y=e,this._z=s,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,s=!0){const i=t.elements,n=i[0],r=i[4],o=i[8],a=i[1],l=i[5],u=i[9],h=i[2],f=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(q(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-r,n)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-q(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(a,l)):(this._y=Math.atan2(-h,n),this._z=0);break;case"ZXY":this._x=Math.asin(q(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(a,n));break;case"ZYX":this._y=Math.asin(-q(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(a,n)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(q(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,n)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-q(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,n)):(this._x=Math.atan2(-u,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,s===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,s){return rn.makeRotationFromQuaternion(t),this.setFromRotationMatrix(rn,e,s)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return on.setFromEuler(this),this.setFromQuaternion(on,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}le.DEFAULT_ORDER="XYZ";class Mr{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let zr=0;const an=new z,Fe=new pe,Yt=new X,vs=new z,Ge=new z,Sr=new z,kr=new pe,ln=new z(1,0,0),cn=new z(0,1,0),hn=new z(0,0,1),un={type:"added"},Ar={type:"removed"},Be={type:"childadded",child:null},mi={type:"childremoved",child:null};class yt extends ds{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:zr++}),this.uuid=Ht(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=yt.DEFAULT_UP.clone();const t=new z,e=new le,s=new pe,i=new z(1,1,1);function n(){s.setFromEuler(e,!1)}function r(){e.setFromQuaternion(s,void 0,!1)}e._onChange(n),s._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:s},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new X},normalMatrix:{value:new Tt}}),this.matrix=new X,this.matrixWorld=new X,this.matrixAutoUpdate=yt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=yt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Mr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Fe.setFromAxisAngle(t,e),this.quaternion.multiply(Fe),this}rotateOnWorldAxis(t,e){return Fe.setFromAxisAngle(t,e),this.quaternion.premultiply(Fe),this}rotateX(t){return this.rotateOnAxis(ln,t)}rotateY(t){return this.rotateOnAxis(cn,t)}rotateZ(t){return this.rotateOnAxis(hn,t)}translateOnAxis(t,e){return an.copy(t).applyQuaternion(this.quaternion),this.position.add(an.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ln,t)}translateY(t){return this.translateOnAxis(cn,t)}translateZ(t){return this.translateOnAxis(hn,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Yt.copy(this.matrixWorld).invert())}lookAt(t,e,s){t.isVector3?vs.copy(t):vs.set(t,e,s);const i=this.parent;this.updateWorldMatrix(!0,!1),Ge.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Yt.lookAt(Ge,vs,this.up):Yt.lookAt(vs,Ge,this.up),this.quaternion.setFromRotationMatrix(Yt),i&&(Yt.extractRotation(i.matrixWorld),Fe.setFromRotationMatrix(Yt),this.quaternion.premultiply(Fe.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(un),Be.child=t,this.dispatchEvent(Be),Be.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let s=0;s<arguments.length;s++)this.remove(arguments[s]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Ar),mi.child=t,this.dispatchEvent(mi),mi.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Yt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Yt.multiply(t.parent.matrixWorld)),t.applyMatrix4(Yt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(un),Be.child=t,this.dispatchEvent(Be),Be.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let s=0,i=this.children.length;s<i;s++){const r=this.children[s].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,s=[]){this[t]===e&&s.push(this);const i=this.children;for(let n=0,r=i.length;n<r;n++)i[n].getObjectsByProperty(t,e,s);return s}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ge,t,Sr),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ge,kr,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let s=0,i=e.length;s<i;s++)e[s].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let s=0,i=e.length;s<i;s++)e[s].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let s=0,i=e.length;s<i;s++)e[s].updateMatrixWorld(t)}updateWorldMatrix(t,e){const s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let n=0,r=i.length;n<r;n++)i[n].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",s={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},s.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function n(o,a){return o[a.uuid]===void 0&&(o[a.uuid]=a.toJSON(t)),a.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=n(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const a=o.shapes;if(Array.isArray(a))for(let l=0,u=a.length;l<u;l++){const h=a[l];n(t.shapes,h)}else n(t.shapes,a)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(n(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let a=0,l=this.material.length;a<l;a++)o.push(n(t.materials,this.material[a]));i.material=o}else i.material=n(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const a=this.animations[o];i.animations.push(n(t.animations,a))}}if(e){const o=r(t.geometries),a=r(t.materials),l=r(t.textures),u=r(t.images),h=r(t.shapes),f=r(t.skeletons),d=r(t.animations),p=r(t.nodes);o.length>0&&(s.geometries=o),a.length>0&&(s.materials=a),l.length>0&&(s.textures=l),u.length>0&&(s.images=u),h.length>0&&(s.shapes=h),f.length>0&&(s.skeletons=f),d.length>0&&(s.animations=d),p.length>0&&(s.nodes=p)}return s.object=i,s;function r(o){const a=[];for(const l in o){const u=o[l];delete u.metadata,a.push(u)}return a}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let s=0;s<t.children.length;s++){const i=t.children[s];this.add(i.clone())}return this}}yt.DEFAULT_UP=new z(0,1,0),yt.DEFAULT_MATRIX_AUTO_UPDATE=!0,yt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Pt=new z,$t=new z,xi=new z,Qt=new z,Pe=new z,Ee=new z,fn=new z,gi=new z,yi=new z,bi=new z,vi=new je,wi=new je,Mi=new je;class zt{constructor(t=new z,e=new z,s=new z){this.a=t,this.b=e,this.c=s}static getNormal(t,e,s,i){i.subVectors(s,e),Pt.subVectors(t,e),i.cross(Pt);const n=i.lengthSq();return n>0?i.multiplyScalar(1/Math.sqrt(n)):i.set(0,0,0)}static getBarycoord(t,e,s,i,n){Pt.subVectors(i,e),$t.subVectors(s,e),xi.subVectors(t,e);const r=Pt.dot(Pt),o=Pt.dot($t),a=Pt.dot(xi),l=$t.dot($t),u=$t.dot(xi),h=r*l-o*o;if(h===0)return n.set(0,0,0),null;const f=1/h,d=(l*a-o*u)*f,p=(r*u-o*a)*f;return n.set(1-d-p,p,d)}static containsPoint(t,e,s,i){return this.getBarycoord(t,e,s,i,Qt)===null?!1:Qt.x>=0&&Qt.y>=0&&Qt.x+Qt.y<=1}static getInterpolation(t,e,s,i,n,r,o,a){return this.getBarycoord(t,e,s,i,Qt)===null?(a.x=0,a.y=0,"z"in a&&(a.z=0),"w"in a&&(a.w=0),null):(a.setScalar(0),a.addScaledVector(n,Qt.x),a.addScaledVector(r,Qt.y),a.addScaledVector(o,Qt.z),a)}static getInterpolatedAttribute(t,e,s,i,n,r){return vi.setScalar(0),wi.setScalar(0),Mi.setScalar(0),vi.fromBufferAttribute(t,e),wi.fromBufferAttribute(t,s),Mi.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(vi,n.x),r.addScaledVector(wi,n.y),r.addScaledVector(Mi,n.z),r}static isFrontFacing(t,e,s,i){return Pt.subVectors(s,e),$t.subVectors(t,e),Pt.cross($t).dot(i)<0}set(t,e,s){return this.a.copy(t),this.b.copy(e),this.c.copy(s),this}setFromPointsAndIndices(t,e,s,i){return this.a.copy(t[e]),this.b.copy(t[s]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,s,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,s),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Pt.subVectors(this.c,this.b),$t.subVectors(this.a,this.b),Pt.cross($t).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return zt.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return zt.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,s,i,n){return zt.getInterpolation(t,this.a,this.b,this.c,e,s,i,n)}containsPoint(t){return zt.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return zt.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const s=this.a,i=this.b,n=this.c;let r,o;Pe.subVectors(i,s),Ee.subVectors(n,s),gi.subVectors(t,s);const a=Pe.dot(gi),l=Ee.dot(gi);if(a<=0&&l<=0)return e.copy(s);yi.subVectors(t,i);const u=Pe.dot(yi),h=Ee.dot(yi);if(u>=0&&h<=u)return e.copy(i);const f=a*h-u*l;if(f<=0&&a>=0&&u<=0)return r=a/(a-u),e.copy(s).addScaledVector(Pe,r);bi.subVectors(t,n);const d=Pe.dot(bi),p=Ee.dot(bi);if(p>=0&&d<=p)return e.copy(n);const m=d*l-a*p;if(m<=0&&l>=0&&p<=0)return o=l/(l-p),e.copy(s).addScaledVector(Ee,o);const g=u*p-d*h;if(g<=0&&h-u>=0&&d-p>=0)return fn.subVectors(n,i),o=(h-u)/(h-u+(d-p)),e.copy(i).addScaledVector(fn,o);const y=1/(g+m+f);return r=m*y,o=f*y,e.copy(s).addScaledVector(Pe,r).addScaledVector(Ee,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const dn={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ce={h:0,s:0,l:0},ws={h:0,s:0,l:0};function zi(c,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?c+(t-c)*6*e:e<1/2?t:e<2/3?c+(t-c)*6*(2/3-e):c}class Wt{constructor(t,e,s){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,s)}set(t,e,s){if(e===void 0&&s===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,s);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Mt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ct.colorSpaceToWorking(this,e),this}setRGB(t,e,s,i=Ct.workingColorSpace){return this.r=t,this.g=e,this.b=s,Ct.colorSpaceToWorking(this,i),this}setHSL(t,e,s,i=Ct.workingColorSpace){if(t=ur(t,1),e=q(e,0,1),s=q(s,0,1),e===0)this.r=this.g=this.b=s;else{const n=s<=.5?s*(1+e):s+e-s*e,r=2*s-n;this.r=zi(r,n,t+1/3),this.g=zi(r,n,t),this.b=zi(r,n,t-1/3)}return Ct.colorSpaceToWorking(this,i),this}setStyle(t,e=Mt){function s(n){n!==void 0&&parseFloat(n)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let n;const r=i[1],o=i[2];switch(r){case"rgb":case"rgba":if(n=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return s(n[4]),this.setRGB(Math.min(255,parseInt(n[1],10))/255,Math.min(255,parseInt(n[2],10))/255,Math.min(255,parseInt(n[3],10))/255,e);if(n=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return s(n[4]),this.setRGB(Math.min(100,parseInt(n[1],10))/100,Math.min(100,parseInt(n[2],10))/100,Math.min(100,parseInt(n[3],10))/100,e);break;case"hsl":case"hsla":if(n=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return s(n[4]),this.setHSL(parseFloat(n[1])/360,parseFloat(n[2])/100,parseFloat(n[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const n=i[1],r=n.length;if(r===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(n,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Mt){const s=dn[t.toLowerCase()];return s!==void 0?this.setHex(s,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Gt(t.r),this.g=Gt(t.g),this.b=Gt(t.b),this}copyLinearToSRGB(t){return this.r=ze(t.r),this.g=ze(t.g),this.b=ze(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Mt){return Ct.workingToColorSpace(dt.copy(this),t),Math.round(q(dt.r*255,0,255))*65536+Math.round(q(dt.g*255,0,255))*256+Math.round(q(dt.b*255,0,255))}getHexString(t=Mt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ct.workingColorSpace){Ct.workingToColorSpace(dt.copy(this),e);const s=dt.r,i=dt.g,n=dt.b,r=Math.max(s,i,n),o=Math.min(s,i,n);let a,l;const u=(o+r)/2;if(o===r)a=0,l=0;else{const h=r-o;switch(l=u<=.5?h/(r+o):h/(2-r-o),r){case s:a=(i-n)/h+(i<n?6:0);break;case i:a=(n-s)/h+2;break;case n:a=(s-i)/h+4;break}a/=6}return t.h=a,t.s=l,t.l=u,t}getRGB(t,e=Ct.workingColorSpace){return Ct.workingToColorSpace(dt.copy(this),e),t.r=dt.r,t.g=dt.g,t.b=dt.b,t}getStyle(t=Mt){Ct.workingToColorSpace(dt.copy(this),t);const e=dt.r,s=dt.g,i=dt.b;return t!==Mt?`color(${t} ${e.toFixed(3)} ${s.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(s*255)},${Math.round(i*255)})`}offsetHSL(t,e,s){return this.getHSL(ce),this.setHSL(ce.h+t,ce.s+e,ce.l+s)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,s){return this.r=t.r+(e.r-t.r)*s,this.g=t.g+(e.g-t.g)*s,this.b=t.b+(e.b-t.b)*s,this}lerpHSL(t,e){this.getHSL(ce),t.getHSL(ws);const s=ni(ce.h,ws.h,e),i=ni(ce.s,ws.s,e),n=ni(ce.l,ws.l,e);return this.setHSL(s,i,n),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,s=this.g,i=this.b,n=t.elements;return this.r=n[0]*e+n[3]*s+n[6]*i,this.g=n[1]*e+n[4]*s+n[7]*i,this.b=n[2]*e+n[5]*s+n[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const dt=new Wt;Wt.NAMES=dn;let _r=0;class Ms extends ds{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:_r++}),this.uuid=Ht(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Wt(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const s=t[e];if(s===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(s):i&&i.isVector3&&s&&s.isVector3?i.copy(s):this[e]=s}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const s={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.color&&this.color.isColor&&(s.color=this.color.getHex()),this.roughness!==void 0&&(s.roughness=this.roughness),this.metalness!==void 0&&(s.metalness=this.metalness),this.sheen!==void 0&&(s.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(s.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(s.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(s.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(s.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(s.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(s.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(s.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(s.shininess=this.shininess),this.clearcoat!==void 0&&(s.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(s.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(s.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(s.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(s.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,s.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(s.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(s.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(s.dispersion=this.dispersion),this.iridescence!==void 0&&(s.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(s.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(s.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(s.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(s.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(s.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(s.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(s.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(s.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(s.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(s.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(s.lightMap=this.lightMap.toJSON(t).uuid,s.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(s.aoMap=this.aoMap.toJSON(t).uuid,s.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(s.bumpMap=this.bumpMap.toJSON(t).uuid,s.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(s.normalMap=this.normalMap.toJSON(t).uuid,s.normalMapType=this.normalMapType,s.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(s.displacementMap=this.displacementMap.toJSON(t).uuid,s.displacementScale=this.displacementScale,s.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(s.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(s.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(s.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(s.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(s.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(s.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(s.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(s.combine=this.combine)),this.envMapRotation!==void 0&&(s.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(s.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(s.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(s.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(s.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(s.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(s.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(s.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(s.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(s.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(s.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(s.size=this.size),this.shadowSide!==null&&(s.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(s.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(s.blending=this.blending),this.side!==0&&(s.side=this.side),this.vertexColors===!0&&(s.vertexColors=!0),this.opacity<1&&(s.opacity=this.opacity),this.transparent===!0&&(s.transparent=!0),this.blendSrc!==204&&(s.blendSrc=this.blendSrc),this.blendDst!==205&&(s.blendDst=this.blendDst),this.blendEquation!==100&&(s.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(s.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(s.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(s.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(s.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(s.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(s.depthFunc=this.depthFunc),this.depthTest===!1&&(s.depthTest=this.depthTest),this.depthWrite===!1&&(s.depthWrite=this.depthWrite),this.colorWrite===!1&&(s.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(s.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(s.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(s.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(s.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(s.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(s.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(s.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(s.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(s.rotation=this.rotation),this.polygonOffset===!0&&(s.polygonOffset=!0),this.polygonOffsetFactor!==0&&(s.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(s.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(s.linewidth=this.linewidth),this.dashSize!==void 0&&(s.dashSize=this.dashSize),this.gapSize!==void 0&&(s.gapSize=this.gapSize),this.scale!==void 0&&(s.scale=this.scale),this.dithering===!0&&(s.dithering=!0),this.alphaTest>0&&(s.alphaTest=this.alphaTest),this.alphaHash===!0&&(s.alphaHash=!0),this.alphaToCoverage===!0&&(s.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(s.premultipliedAlpha=!0),this.forceSinglePass===!0&&(s.forceSinglePass=!0),this.wireframe===!0&&(s.wireframe=!0),this.wireframeLinewidth>1&&(s.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(s.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(s.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(s.flatShading=!0),this.visible===!1&&(s.visible=!1),this.toneMapped===!1&&(s.toneMapped=!1),this.fog===!1&&(s.fog=!1),Object.keys(this.userData).length>0&&(s.userData=this.userData);function i(n){const r=[];for(const o in n){const a=n[o];delete a.metadata,r.push(a)}return r}if(e){const n=i(t.textures),r=i(t.images);n.length>0&&(s.textures=n),r.length>0&&(s.images=r)}return s}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let s=null;if(e!==null){const i=e.length;s=new Array(i);for(let n=0;n!==i;++n)s[n]=e[n].clone()}return this.clippingPlanes=s,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Si extends Ms{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new le,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const nt=new z,zs=new P;let Tr=0;class Et{constructor(t,e,s=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Tr++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=s,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,s){t*=this.itemSize,s*=e.itemSize;for(let i=0,n=this.itemSize;i<n;i++)this.array[t+i]=e.array[s+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,s=this.count;e<s;e++)zs.fromBufferAttribute(this,e),zs.applyMatrix3(t),this.setXY(e,zs.x,zs.y);else if(this.itemSize===3)for(let e=0,s=this.count;e<s;e++)nt.fromBufferAttribute(this,e),nt.applyMatrix3(t),this.setXYZ(e,nt.x,nt.y,nt.z);return this}applyMatrix4(t){for(let e=0,s=this.count;e<s;e++)nt.fromBufferAttribute(this,e),nt.applyMatrix4(t),this.setXYZ(e,nt.x,nt.y,nt.z);return this}applyNormalMatrix(t){for(let e=0,s=this.count;e<s;e++)nt.fromBufferAttribute(this,e),nt.applyNormalMatrix(t),this.setXYZ(e,nt.x,nt.y,nt.z);return this}transformDirection(t){for(let e=0,s=this.count;e<s;e++)nt.fromBufferAttribute(this,e),nt.transformDirection(t),this.setXYZ(e,nt.x,nt.y,nt.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let s=this.array[t*this.itemSize+e];return this.normalized&&(s=Dt(s,this.array)),s}setComponent(t,e,s){return this.normalized&&(s=j(s,this.array)),this.array[t*this.itemSize+e]=s,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Dt(e,this.array)),e}setX(t,e){return this.normalized&&(e=j(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Dt(e,this.array)),e}setY(t,e){return this.normalized&&(e=j(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Dt(e,this.array)),e}setZ(t,e){return this.normalized&&(e=j(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Dt(e,this.array)),e}setW(t,e){return this.normalized&&(e=j(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,s){return t*=this.itemSize,this.normalized&&(e=j(e,this.array),s=j(s,this.array)),this.array[t+0]=e,this.array[t+1]=s,this}setXYZ(t,e,s,i){return t*=this.itemSize,this.normalized&&(e=j(e,this.array),s=j(s,this.array),i=j(i,this.array)),this.array[t+0]=e,this.array[t+1]=s,this.array[t+2]=i,this}setXYZW(t,e,s,i,n){return t*=this.itemSize,this.normalized&&(e=j(e,this.array),s=j(s,this.array),i=j(i,this.array),n=j(n,this.array)),this.array[t+0]=e,this.array[t+1]=s,this.array[t+2]=i,this.array[t+3]=n,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==35044&&(t.usage=this.usage),t}}class Cr extends Et{constructor(t,e,s){super(new Uint16Array(t),e,s)}}class Fr extends Et{constructor(t,e,s){super(new Uint32Array(t),e,s)}}class D extends Et{constructor(t,e,s){super(new Float32Array(t),e,s)}}let Br=0;const St=new X,ki=new yt,Re=new z,bt=new me,Xe=new me,ct=new z;class st extends ds{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Br++}),this.uuid=Ht(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(fr(t)?Fr:Cr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,s=0){this.groups.push({start:t,count:e,materialIndex:s})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const s=this.attributes.normal;if(s!==void 0){const n=new Tt().getNormalMatrix(t);s.applyNormalMatrix(n),s.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return St.makeRotationFromQuaternion(t),this.applyMatrix4(St),this}rotateX(t){return St.makeRotationX(t),this.applyMatrix4(St),this}rotateY(t){return St.makeRotationY(t),this.applyMatrix4(St),this}rotateZ(t){return St.makeRotationZ(t),this.applyMatrix4(St),this}translate(t,e,s){return St.makeTranslation(t,e,s),this.applyMatrix4(St),this}scale(t,e,s){return St.makeScale(t,e,s),this.applyMatrix4(St),this}lookAt(t){return ki.lookAt(t),ki.updateMatrix(),this.applyMatrix4(ki.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Re).negate(),this.translate(Re.x,Re.y,Re.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const s=[];for(let i=0,n=t.length;i<n;i++){const r=t[i];s.push(r.x,r.y,r.z||0)}this.setAttribute("position",new D(s,3))}else{const s=Math.min(t.length,e.count);for(let i=0;i<s;i++){const n=t[i];e.setXYZ(i,n.x,n.y,n.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new me);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let s=0,i=e.length;s<i;s++){const n=e[s];bt.setFromBufferAttribute(n),this.morphTargetsRelative?(ct.addVectors(this.boundingBox.min,bt.min),this.boundingBox.expandByPoint(ct),ct.addVectors(this.boundingBox.max,bt.max),this.boundingBox.expandByPoint(ct)):(this.boundingBox.expandByPoint(bt.min),this.boundingBox.expandByPoint(bt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Te);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(t){const s=this.boundingSphere.center;if(bt.setFromBufferAttribute(t),e)for(let n=0,r=e.length;n<r;n++){const o=e[n];Xe.setFromBufferAttribute(o),this.morphTargetsRelative?(ct.addVectors(bt.min,Xe.min),bt.expandByPoint(ct),ct.addVectors(bt.max,Xe.max),bt.expandByPoint(ct)):(bt.expandByPoint(Xe.min),bt.expandByPoint(Xe.max))}bt.getCenter(s);let i=0;for(let n=0,r=t.count;n<r;n++)ct.fromBufferAttribute(t,n),i=Math.max(i,s.distanceToSquared(ct));if(e)for(let n=0,r=e.length;n<r;n++){const o=e[n],a=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)ct.fromBufferAttribute(o,l),a&&(Re.fromBufferAttribute(t,l),ct.add(Re)),i=Math.max(i,s.distanceToSquared(ct))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const s=e.position,i=e.normal,n=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Et(new Float32Array(4*s.count),4));const r=this.getAttribute("tangent"),o=[],a=[];for(let _=0;_<s.count;_++)o[_]=new z,a[_]=new z;const l=new z,u=new z,h=new z,f=new P,d=new P,p=new P,m=new z,g=new z;function y(_,E,N){l.fromBufferAttribute(s,_),u.fromBufferAttribute(s,E),h.fromBufferAttribute(s,N),f.fromBufferAttribute(n,_),d.fromBufferAttribute(n,E),p.fromBufferAttribute(n,N),u.sub(l),h.sub(l),d.sub(f),p.sub(f);const O=1/(d.x*p.y-p.x*d.y);isFinite(O)&&(m.copy(u).multiplyScalar(p.y).addScaledVector(h,-d.y).multiplyScalar(O),g.copy(h).multiplyScalar(d.x).addScaledVector(u,-p.x).multiplyScalar(O),o[_].add(m),o[E].add(m),o[N].add(m),a[_].add(g),a[E].add(g),a[N].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let _=0,E=M.length;_<E;++_){const N=M[_],O=N.start,W=N.count;for(let U=O,G=O+W;U<G;U+=3)y(t.getX(U+0),t.getX(U+1),t.getX(U+2))}const b=new z,w=new z,S=new z,k=new z;function A(_){S.fromBufferAttribute(i,_),k.copy(S);const E=o[_];b.copy(E),b.sub(S.multiplyScalar(S.dot(E))).normalize(),w.crossVectors(k,E);const O=w.dot(a[_])<0?-1:1;r.setXYZW(_,b.x,b.y,b.z,O)}for(let _=0,E=M.length;_<E;++_){const N=M[_],O=N.start,W=N.count;for(let U=O,G=O+W;U<G;U+=3)A(t.getX(U+0)),A(t.getX(U+1)),A(t.getX(U+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let s=this.getAttribute("normal");if(s===void 0)s=new Et(new Float32Array(e.count*3),3),this.setAttribute("normal",s);else for(let f=0,d=s.count;f<d;f++)s.setXYZ(f,0,0,0);const i=new z,n=new z,r=new z,o=new z,a=new z,l=new z,u=new z,h=new z;if(t)for(let f=0,d=t.count;f<d;f+=3){const p=t.getX(f+0),m=t.getX(f+1),g=t.getX(f+2);i.fromBufferAttribute(e,p),n.fromBufferAttribute(e,m),r.fromBufferAttribute(e,g),u.subVectors(r,n),h.subVectors(i,n),u.cross(h),o.fromBufferAttribute(s,p),a.fromBufferAttribute(s,m),l.fromBufferAttribute(s,g),o.add(u),a.add(u),l.add(u),s.setXYZ(p,o.x,o.y,o.z),s.setXYZ(m,a.x,a.y,a.z),s.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)i.fromBufferAttribute(e,f+0),n.fromBufferAttribute(e,f+1),r.fromBufferAttribute(e,f+2),u.subVectors(r,n),h.subVectors(i,n),u.cross(h),s.setXYZ(f+0,u.x,u.y,u.z),s.setXYZ(f+1,u.x,u.y,u.z),s.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),s.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,s=t.count;e<s;e++)ct.fromBufferAttribute(t,e),ct.normalize(),t.setXYZ(e,ct.x,ct.y,ct.z)}toNonIndexed(){function t(o,a){const l=o.array,u=o.itemSize,h=o.normalized,f=new l.constructor(a.length*u);let d=0,p=0;for(let m=0,g=a.length;m<g;m++){o.isInterleavedBufferAttribute?d=a[m]*o.data.stride+o.offset:d=a[m]*u;for(let y=0;y<u;y++)f[p++]=l[d++]}return new Et(f,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new st,s=this.index.array,i=this.attributes;for(const o in i){const a=i[o],l=t(a,s);e.setAttribute(o,l)}const n=this.morphAttributes;for(const o in n){const a=[],l=n[o];for(let u=0,h=l.length;u<h;u++){const f=l[u],d=t(f,s);a.push(d)}e.morphAttributes[o]=a}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let o=0,a=r.length;o<a;o++){const l=r[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const a=this.parameters;for(const l in a)a[l]!==void 0&&(t[l]=a[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const s=this.attributes;for(const a in s){const l=s[a];t.data.attributes[a]=l.toJSON(t.data)}const i={};let n=!1;for(const a in this.morphAttributes){const l=this.morphAttributes[a],u=[];for(let h=0,f=l.length;h<f;h++){const d=l[h];u.push(d.toJSON(t.data))}u.length>0&&(i[a]=u,n=!0)}n&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const s=t.index;s!==null&&this.setIndex(s.clone());const i=t.attributes;for(const l in i){const u=i[l];this.setAttribute(l,u.clone(e))}const n=t.morphAttributes;for(const l in n){const u=[],h=n[l];for(let f=0,d=h.length;f<d;f++)u.push(h[f].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let l=0,u=r.length;l<u;l++){const h=r[l];this.addGroup(h.start,h.count,h.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const a=t.boundingSphere;return a!==null&&(this.boundingSphere=a.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const pn=new X,ye=new pi,Ss=new Te,mn=new z,ks=new z,As=new z,_s=new z,Ai=new z,Ts=new z,xn=new z,Cs=new z;class _i extends yt{constructor(t=new st,e=new Si){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,s=Object.keys(e);if(s.length>0){const i=e[s[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,r=i.length;n<r;n++){const o=i[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=n}}}}getVertexPosition(t,e){const s=this.geometry,i=s.attributes.position,n=s.morphAttributes.position,r=s.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(n&&o){Ts.set(0,0,0);for(let a=0,l=n.length;a<l;a++){const u=o[a],h=n[a];u!==0&&(Ai.fromBufferAttribute(h,t),r?Ts.addScaledVector(Ai,u):Ts.addScaledVector(Ai.sub(e),u))}e.add(Ts)}return e}raycast(t,e){const s=this.geometry,i=this.material,n=this.matrixWorld;i!==void 0&&(s.boundingSphere===null&&s.computeBoundingSphere(),Ss.copy(s.boundingSphere),Ss.applyMatrix4(n),ye.copy(t.ray).recast(t.near),!(Ss.containsPoint(ye.origin)===!1&&(ye.intersectSphere(Ss,mn)===null||ye.origin.distanceToSquared(mn)>(t.far-t.near)**2))&&(pn.copy(n).invert(),ye.copy(t.ray).applyMatrix4(pn),!(s.boundingBox!==null&&ye.intersectsBox(s.boundingBox)===!1)&&this._computeIntersections(t,e,ye)))}_computeIntersections(t,e,s){let i;const n=this.geometry,r=this.material,o=n.index,a=n.attributes.position,l=n.attributes.uv,u=n.attributes.uv1,h=n.attributes.normal,f=n.groups,d=n.drawRange;if(o!==null)if(Array.isArray(r))for(let p=0,m=f.length;p<m;p++){const g=f[p],y=r[g.materialIndex],M=Math.max(g.start,d.start),b=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let w=M,S=b;w<S;w+=3){const k=o.getX(w),A=o.getX(w+1),_=o.getX(w+2);i=Fs(this,y,t,s,l,u,h,k,A,_),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const p=Math.max(0,d.start),m=Math.min(o.count,d.start+d.count);for(let g=p,y=m;g<y;g+=3){const M=o.getX(g),b=o.getX(g+1),w=o.getX(g+2);i=Fs(this,r,t,s,l,u,h,M,b,w),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(a!==void 0)if(Array.isArray(r))for(let p=0,m=f.length;p<m;p++){const g=f[p],y=r[g.materialIndex],M=Math.max(g.start,d.start),b=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let w=M,S=b;w<S;w+=3){const k=w,A=w+1,_=w+2;i=Fs(this,y,t,s,l,u,h,k,A,_),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const p=Math.max(0,d.start),m=Math.min(a.count,d.start+d.count);for(let g=p,y=m;g<y;g+=3){const M=g,b=g+1,w=g+2;i=Fs(this,r,t,s,l,u,h,M,b,w),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}}function Pr(c,t,e,s,i,n,r,o){let a;if(t.side===1?a=s.intersectTriangle(r,n,i,!0,o):a=s.intersectTriangle(i,n,r,t.side===0,o),a===null)return null;Cs.copy(o),Cs.applyMatrix4(c.matrixWorld);const l=e.ray.origin.distanceTo(Cs);return l<e.near||l>e.far?null:{distance:l,point:Cs.clone(),object:c}}function Fs(c,t,e,s,i,n,r,o,a,l){c.getVertexPosition(o,ks),c.getVertexPosition(a,As),c.getVertexPosition(l,_s);const u=Pr(c,t,e,s,ks,As,_s,xn);if(u){const h=new z;zt.getBarycoord(xn,ks,As,_s,h),i&&(u.uv=zt.getInterpolatedAttribute(i,o,a,l,h,new P)),n&&(u.uv1=zt.getInterpolatedAttribute(n,o,a,l,h,new P)),r&&(u.normal=zt.getInterpolatedAttribute(r,o,a,l,h,new z),u.normal.dot(s.direction)>0&&u.normal.multiplyScalar(-1));const f={a:o,b:a,c:l,normal:new z,materialIndex:0};zt.getNormal(ks,As,_s,f.normal),u.face=f,u.barycoord=h}return u}class be extends st{constructor(t=1,e=1,s=1,i=1,n=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:s,widthSegments:i,heightSegments:n,depthSegments:r};const o=this;i=Math.floor(i),n=Math.floor(n),r=Math.floor(r);const a=[],l=[],u=[],h=[];let f=0,d=0;p("z","y","x",-1,-1,s,e,t,r,n,0),p("z","y","x",1,-1,s,e,-t,r,n,1),p("x","z","y",1,1,t,s,e,i,r,2),p("x","z","y",1,-1,t,s,-e,i,r,3),p("x","y","z",1,-1,t,e,s,i,n,4),p("x","y","z",-1,-1,t,e,-s,i,n,5),this.setIndex(a),this.setAttribute("position",new D(l,3)),this.setAttribute("normal",new D(u,3)),this.setAttribute("uv",new D(h,2));function p(m,g,y,M,b,w,S,k,A,_,E){const N=w/A,O=S/_,W=w/2,U=S/2,G=k/2,J=A+1,at=_+1;let ut=0,Lt=0;const tt=new z;for(let ot=0;ot<at;ot++){const et=ot*O-U;for(let qt=0;qt<J;qt++){const _t=qt*N-W;tt[m]=_t*M,tt[g]=et*b,tt[y]=G,l.push(tt.x,tt.y,tt.z),tt[m]=0,tt[g]=0,tt[y]=k>0?1:-1,u.push(tt.x,tt.y,tt.z),h.push(qt/A),h.push(1-ot/_),ut+=1}}for(let ot=0;ot<_;ot++)for(let et=0;et<A;et++){const qt=f+et+J*ot,_t=f+et+J*(ot+1),Ue=f+(et+1)+J*(ot+1),fs=f+(et+1)+J*ot;a.push(qt,_t,fs),a.push(_t,Ue,fs),Lt+=6}o.addGroup(d,Lt,E),d+=Lt,f+=ut}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new be(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Er(c){const t={};for(const e in c){t[e]={};for(const s in c[e]){const i=c[e][s];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][s]=null):t[e][s]=i.clone():Array.isArray(i)?t[e][s]=i.slice():t[e][s]=i}}return t}function Rr(c){const t=[];for(let e=0;e<c.length;e++)t.push(c[e].clone());return t}var Ir=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Nr=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Y extends Ms{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ir,this.fragmentShader=Nr,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Er(t.uniforms),this.uniformsGroups=Rr(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const r=this.uniforms[i].value;r&&r.isTexture?e.uniforms[i]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[i]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[i]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[i]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[i]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[i]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[i]={type:"m4",value:r.toArray()}:e.uniforms[i]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const s={};for(const i in this.extensions)this.extensions[i]===!0&&(s[i]=!0);return Object.keys(s).length>0&&(e.extensions=s),e}}class Or extends yt{constructor(){super(),this.isGroup=!0,this.type="Group"}}class Lr extends yt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new le,this.environmentIntensity=1,this.environmentRotation=new le,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class qr{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=35044,this.updateRanges=[],this.version=0,this.uuid=Ht()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,s){t*=this.stride,s*=e.stride;for(let i=0,n=this.stride;i<n;i++)this.array[t+i]=e.array[s+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ht()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),s=new this.constructor(e,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ht()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const pt=new z;class Ze{constructor(t,e,s,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=s,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,s=this.data.count;e<s;e++)pt.fromBufferAttribute(this,e),pt.applyMatrix4(t),this.setXYZ(e,pt.x,pt.y,pt.z);return this}applyNormalMatrix(t){for(let e=0,s=this.count;e<s;e++)pt.fromBufferAttribute(this,e),pt.applyNormalMatrix(t),this.setXYZ(e,pt.x,pt.y,pt.z);return this}transformDirection(t){for(let e=0,s=this.count;e<s;e++)pt.fromBufferAttribute(this,e),pt.transformDirection(t),this.setXYZ(e,pt.x,pt.y,pt.z);return this}getComponent(t,e){let s=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(s=Dt(s,this.array)),s}setComponent(t,e,s){return this.normalized&&(s=j(s,this.array)),this.data.array[t*this.data.stride+this.offset+e]=s,this}setX(t,e){return this.normalized&&(e=j(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=j(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=j(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=j(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Dt(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Dt(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Dt(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Dt(e,this.array)),e}setXY(t,e,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=j(e,this.array),s=j(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=s,this}setXYZ(t,e,s,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=j(e,this.array),s=j(s,this.array),i=j(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=s,this.data.array[t+2]=i,this}setXYZW(t,e,s,i,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=j(e,this.array),s=j(s,this.array),i=j(i,this.array),n=j(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=s,this.data.array[t+2]=i,this.data.array[t+3]=n,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let s=0;s<this.count;s++){const i=s*this.data.stride+this.offset;for(let n=0;n<this.itemSize;n++)e.push(this.data.array[i+n])}return new Et(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Ze(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let s=0;s<this.count;s++){const i=s*this.data.stride+this.offset;for(let n=0;n<this.itemSize;n++)e.push(this.data.array[i+n])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Bs extends Vt{constructor(t=null,e=1,s=1,i,n,r,o,a,l=1003,u=1003,h,f){super(null,r,o,a,l,u,i,n,h,f),this.isDataTexture=!0,this.image={data:t,width:e,height:s},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class kt extends Et{constructor(t,e,s,i=1){super(t,e,s),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ie=new X,gn=new X,Ps=[],yn=new me,Dr=new X,Ye=new _i,$e=new Te;class Ti extends _i{constructor(t,e,s){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new kt(new Float32Array(s*16),16),this.instanceColor=null,this.morphTexture=null,this.count=s,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<s;i++)this.setMatrixAt(i,Dr)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new me),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let s=0;s<e;s++)this.getMatrixAt(s,Ie),yn.copy(t.boundingBox).applyMatrix4(Ie),this.boundingBox.union(yn)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Te),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let s=0;s<e;s++)this.getMatrixAt(s,Ie),$e.copy(t.boundingSphere).applyMatrix4(Ie),this.boundingSphere.union($e)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const s=e.morphTargetInfluences,i=this.morphTexture.source.data.data,n=s.length+1,r=t*n+1;for(let o=0;o<s.length;o++)s[o]=i[r+o]}raycast(t,e){const s=this.matrixWorld,i=this.count;if(Ye.geometry=this.geometry,Ye.material=this.material,Ye.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),$e.copy(this.boundingSphere),$e.applyMatrix4(s),t.ray.intersectsSphere($e)!==!1))for(let n=0;n<i;n++){this.getMatrixAt(n,Ie),gn.multiplyMatrices(s,Ie),Ye.matrixWorld=gn,Ye.raycast(t,Ps);for(let r=0,o=Ps.length;r<o;r++){const a=Ps[r];a.instanceId=n,a.object=this,e.push(a)}Ps.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new kt(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const s=e.morphTargetInfluences,i=s.length+1;this.morphTexture===null&&(this.morphTexture=new Bs(new Float32Array(i*this.count),i,this.count,1028,1015));const n=this.morphTexture.source.data.data;let r=0;for(let l=0;l<s.length;l++)r+=s[l];const o=this.geometry.morphTargetsRelative?1:1-r,a=i*t;n[a]=o,n.set(s,a+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}class Es extends Ms{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Wt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Rs=new z,Is=new z,bn=new X,Qe=new pi,Ns=new Te,Ci=new z,vn=new z;class Vr extends yt{constructor(t=new st,e=new Es){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,s=[0];for(let i=1,n=e.count;i<n;i++)Rs.fromBufferAttribute(e,i-1),Is.fromBufferAttribute(e,i),s[i]=s[i-1],s[i]+=Rs.distanceTo(Is);t.setAttribute("lineDistance",new D(s,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const s=this.geometry,i=this.matrixWorld,n=t.params.Line.threshold,r=s.drawRange;if(s.boundingSphere===null&&s.computeBoundingSphere(),Ns.copy(s.boundingSphere),Ns.applyMatrix4(i),Ns.radius+=n,t.ray.intersectsSphere(Ns)===!1)return;bn.copy(i).invert(),Qe.copy(t.ray).applyMatrix4(bn);const o=n/((this.scale.x+this.scale.y+this.scale.z)/3),a=o*o,l=this.isLineSegments?2:1,u=s.index,f=s.attributes.position;if(u!==null){const d=Math.max(0,r.start),p=Math.min(u.count,r.start+r.count);for(let m=d,g=p-1;m<g;m+=l){const y=u.getX(m),M=u.getX(m+1),b=Os(this,t,Qe,a,y,M,m);b&&e.push(b)}if(this.isLineLoop){const m=u.getX(p-1),g=u.getX(d),y=Os(this,t,Qe,a,m,g,p-1);y&&e.push(y)}}else{const d=Math.max(0,r.start),p=Math.min(f.count,r.start+r.count);for(let m=d,g=p-1;m<g;m+=l){const y=Os(this,t,Qe,a,m,m+1,m);y&&e.push(y)}if(this.isLineLoop){const m=Os(this,t,Qe,a,p-1,d,p-1);m&&e.push(m)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,s=Object.keys(e);if(s.length>0){const i=e[s[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,r=i.length;n<r;n++){const o=i[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=n}}}}}function Os(c,t,e,s,i,n,r){const o=c.geometry.attributes.position;if(Rs.fromBufferAttribute(o,i),Is.fromBufferAttribute(o,n),e.distanceSqToSegment(Rs,Is,Ci,vn)>s)return;Ci.applyMatrix4(c.matrixWorld);const l=t.ray.origin.distanceTo(Ci);if(!(l<t.near||l>t.far))return{distance:l,point:vn.clone().applyMatrix4(c.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:c}}const wn=new z,Mn=new z;class Ls extends Vr{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,s=[];for(let i=0,n=e.count;i<n;i+=2)wn.fromBufferAttribute(e,i),Mn.fromBufferAttribute(e,i+1),s[i]=i===0?0:s[i-1],s[i+1]=s[i]+wn.distanceTo(Mn);t.setAttribute("lineDistance",new D(s,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Wr extends Ms{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Wt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const zn=new X,Fi=new pi,qs=new Te,Ds=new z;class Sn extends yt{constructor(t=new st,e=new Wr){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const s=this.geometry,i=this.matrixWorld,n=t.params.Points.threshold,r=s.drawRange;if(s.boundingSphere===null&&s.computeBoundingSphere(),qs.copy(s.boundingSphere),qs.applyMatrix4(i),qs.radius+=n,t.ray.intersectsSphere(qs)===!1)return;zn.copy(i).invert(),Fi.copy(t.ray).applyMatrix4(zn);const o=n/((this.scale.x+this.scale.y+this.scale.z)/3),a=o*o,l=s.index,h=s.attributes.position;if(l!==null){const f=Math.max(0,r.start),d=Math.min(l.count,r.start+r.count);for(let p=f,m=d;p<m;p++){const g=l.getX(p);Ds.fromBufferAttribute(h,g),kn(Ds,g,a,i,t,e,this)}}else{const f=Math.max(0,r.start),d=Math.min(h.count,r.start+r.count);for(let p=f,m=d;p<m;p++)Ds.fromBufferAttribute(h,p),kn(Ds,p,a,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,s=Object.keys(e);if(s.length>0){const i=e[s[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,r=i.length;n<r;n++){const o=i[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=n}}}}}function kn(c,t,e,s,i,n,r){const o=Fi.distanceSqToPoint(c);if(o<e){const a=new z;Fi.closestPointToPoint(c,a),a.applyMatrix4(s);const l=i.ray.origin.distanceTo(a);if(l<i.near||l>i.far)return;n.push({distance:l,distanceToRay:Math.sqrt(o),point:a,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}class Ur extends Vt{constructor(t,e,s,i,n,r,o,a,l){super(t,e,s,i,n,r,o,a,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ne extends st{constructor(t=1,e=1,s=1,i=32,n=1,r=!1,o=0,a=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:s,radialSegments:i,heightSegments:n,openEnded:r,thetaStart:o,thetaLength:a};const l=this;i=Math.floor(i),n=Math.floor(n);const u=[],h=[],f=[],d=[];let p=0;const m=[],g=s/2;let y=0;M(),r===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(u),this.setAttribute("position",new D(h,3)),this.setAttribute("normal",new D(f,3)),this.setAttribute("uv",new D(d,2));function M(){const w=new z,S=new z;let k=0;const A=(e-t)/s;for(let _=0;_<=n;_++){const E=[],N=_/n,O=N*(e-t)+t;for(let W=0;W<=i;W++){const U=W/i,G=U*a+o,J=Math.sin(G),at=Math.cos(G);S.x=O*J,S.y=-N*s+g,S.z=O*at,h.push(S.x,S.y,S.z),w.set(J,A,at).normalize(),f.push(w.x,w.y,w.z),d.push(U,1-N),E.push(p++)}m.push(E)}for(let _=0;_<i;_++)for(let E=0;E<n;E++){const N=m[E][_],O=m[E+1][_],W=m[E+1][_+1],U=m[E][_+1];(t>0||E!==0)&&(u.push(N,O,U),k+=3),(e>0||E!==n-1)&&(u.push(O,W,U),k+=3)}l.addGroup(y,k,0),y+=k}function b(w){const S=p,k=new P,A=new z;let _=0;const E=w===!0?t:e,N=w===!0?1:-1;for(let W=1;W<=i;W++)h.push(0,g*N,0),f.push(0,N,0),d.push(.5,.5),p++;const O=p;for(let W=0;W<=i;W++){const G=W/i*a+o,J=Math.cos(G),at=Math.sin(G);A.x=E*at,A.y=g*N,A.z=E*J,h.push(A.x,A.y,A.z),f.push(0,N,0),k.x=J*.5+.5,k.y=at*.5*N+.5,d.push(k.x,k.y),p++}for(let W=0;W<i;W++){const U=S+W,G=O+W;w===!0?u.push(G,G+1,U):u.push(G+1,G,U),_+=3}l.addGroup(y,_,w===!0?1:2),y+=_}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ne(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}const Vs=new z,Ws=new z,Bi=new z,Us=new zt;class jr extends st{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const i=Math.pow(10,4),n=Math.cos(hr*e),r=t.getIndex(),o=t.getAttribute("position"),a=r?r.count:o.count,l=[0,0,0],u=["a","b","c"],h=new Array(3),f={},d=[];for(let p=0;p<a;p+=3){r?(l[0]=r.getX(p),l[1]=r.getX(p+1),l[2]=r.getX(p+2)):(l[0]=p,l[1]=p+1,l[2]=p+2);const{a:m,b:g,c:y}=Us;if(m.fromBufferAttribute(o,l[0]),g.fromBufferAttribute(o,l[1]),y.fromBufferAttribute(o,l[2]),Us.getNormal(Bi),h[0]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,h[1]=`${Math.round(g.x*i)},${Math.round(g.y*i)},${Math.round(g.z*i)}`,h[2]=`${Math.round(y.x*i)},${Math.round(y.y*i)},${Math.round(y.z*i)}`,!(h[0]===h[1]||h[1]===h[2]||h[2]===h[0]))for(let M=0;M<3;M++){const b=(M+1)%3,w=h[M],S=h[b],k=Us[u[M]],A=Us[u[b]],_=`${w}_${S}`,E=`${S}_${w}`;E in f&&f[E]?(Bi.dot(f[E].normal)<=n&&(d.push(k.x,k.y,k.z),d.push(A.x,A.y,A.z)),f[E]=null):_ in f||(f[_]={index0:l[M],index1:l[b],normal:Bi.clone()})}}for(const p in f)if(f[p]){const{index0:m,index1:g}=f[p];Vs.fromBufferAttribute(o,m),Ws.fromBufferAttribute(o,g),d.push(Vs.x,Vs.y,Vs.z),d.push(Ws.x,Ws.y,Ws.z)}this.setAttribute("position",new D(d,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class Rt{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){const s=this.getUtoTmapping(t);return this.getPoint(s,e)}getPoints(t=5){const e=[];for(let s=0;s<=t;s++)e.push(this.getPoint(s/t));return e}getSpacedPoints(t=5){const e=[];for(let s=0;s<=t;s++)e.push(this.getPointAt(s/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let s,i=this.getPoint(0),n=0;e.push(0);for(let r=1;r<=t;r++)s=this.getPoint(r/t),n+=s.distanceTo(i),e.push(n),i=s;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const s=this.getLengths();let i=0;const n=s.length;let r;e?r=e:r=t*s[n-1];let o=0,a=n-1,l;for(;o<=a;)if(i=Math.floor(o+(a-o)/2),l=s[i]-r,l<0)o=i+1;else if(l>0)a=i-1;else{a=i;break}if(i=a,s[i]===r)return i/(n-1);const u=s[i],f=s[i+1]-u,d=(r-u)/f;return(i+d)/(n-1)}getTangent(t,e){let i=t-1e-4,n=t+1e-4;i<0&&(i=0),n>1&&(n=1);const r=this.getPoint(i),o=this.getPoint(n),a=e||(r.isVector2?new P:new z);return a.copy(o).sub(r).normalize(),a}getTangentAt(t,e){const s=this.getUtoTmapping(t);return this.getTangent(s,e)}computeFrenetFrames(t,e=!1){const s=new z,i=[],n=[],r=[],o=new z,a=new X;for(let d=0;d<=t;d++){const p=d/t;i[d]=this.getTangentAt(p,new z)}n[0]=new z,r[0]=new z;let l=Number.MAX_VALUE;const u=Math.abs(i[0].x),h=Math.abs(i[0].y),f=Math.abs(i[0].z);u<=l&&(l=u,s.set(1,0,0)),h<=l&&(l=h,s.set(0,1,0)),f<=l&&s.set(0,0,1),o.crossVectors(i[0],s).normalize(),n[0].crossVectors(i[0],o),r[0].crossVectors(i[0],n[0]);for(let d=1;d<=t;d++){if(n[d]=n[d-1].clone(),r[d]=r[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(q(i[d-1].dot(i[d]),-1,1));n[d].applyMatrix4(a.makeRotationAxis(o,p))}r[d].crossVectors(i[d],n[d])}if(e===!0){let d=Math.acos(q(n[0].dot(n[t]),-1,1));d/=t,i[0].dot(o.crossVectors(n[0],n[t]))>0&&(d=-d);for(let p=1;p<=t;p++)n[p].applyMatrix4(a.makeRotationAxis(i[p],d*p)),r[p].crossVectors(i[p],n[p])}return{tangents:i,normals:n,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Pi extends Rt{constructor(t=0,e=0,s=1,i=1,n=0,r=Math.PI*2,o=!1,a=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=s,this.yRadius=i,this.aStartAngle=n,this.aEndAngle=r,this.aClockwise=o,this.aRotation=a}getPoint(t,e=new P){const s=e,i=Math.PI*2;let n=this.aEndAngle-this.aStartAngle;const r=Math.abs(n)<Number.EPSILON;for(;n<0;)n+=i;for(;n>i;)n-=i;n<Number.EPSILON&&(r?n=0:n=i),this.aClockwise===!0&&!r&&(n===i?n=-i:n=n-i);const o=this.aStartAngle+t*n;let a=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),f=a-this.aX,d=l-this.aY;a=f*u-d*h+this.aX,l=f*h+d*u+this.aY}return s.set(a,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class Jr extends Pi{constructor(t,e,s,i,n,r){super(t,e,s,s,i,n,r),this.isArcCurve=!0,this.type="ArcCurve"}}function Ei(){let c=0,t=0,e=0,s=0;function i(n,r,o,a){c=n,t=o,e=-3*n+3*r-2*o-a,s=2*n-2*r+o+a}return{initCatmullRom:function(n,r,o,a,l){i(r,o,l*(o-n),l*(a-r))},initNonuniformCatmullRom:function(n,r,o,a,l,u,h){let f=(r-n)/l-(o-n)/(l+u)+(o-r)/u,d=(o-r)/u-(a-r)/(u+h)+(a-o)/h;f*=u,d*=u,i(r,o,f,d)},calc:function(n){const r=n*n,o=r*n;return c+t*n+e*r+s*o}}}const js=new z,Ri=new Ei,Ii=new Ei,Ni=new Ei;class An extends Rt{constructor(t=[],e=!1,s="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=s,this.tension=i}getPoint(t,e=new z){const s=e,i=this.points,n=i.length,r=(n-(this.closed?0:1))*t;let o=Math.floor(r),a=r-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/n)+1)*n:a===0&&o===n-1&&(o=n-2,a=1);let l,u;this.closed||o>0?l=i[(o-1)%n]:(js.subVectors(i[0],i[1]).add(i[0]),l=js);const h=i[o%n],f=i[(o+1)%n];if(this.closed||o+2<n?u=i[(o+2)%n]:(js.subVectors(i[n-1],i[n-2]).add(i[n-1]),u=js),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let p=Math.pow(l.distanceToSquared(h),d),m=Math.pow(h.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(u),d);m<1e-4&&(m=1),p<1e-4&&(p=m),g<1e-4&&(g=m),Ri.initNonuniformCatmullRom(l.x,h.x,f.x,u.x,p,m,g),Ii.initNonuniformCatmullRom(l.y,h.y,f.y,u.y,p,m,g),Ni.initNonuniformCatmullRom(l.z,h.z,f.z,u.z,p,m,g)}else this.curveType==="catmullrom"&&(Ri.initCatmullRom(l.x,h.x,f.x,u.x,this.tension),Ii.initCatmullRom(l.y,h.y,f.y,u.y,this.tension),Ni.initCatmullRom(l.z,h.z,f.z,u.z,this.tension));return s.set(Ri.calc(a),Ii.calc(a),Ni.calc(a)),s}copy(t){super.copy(t),this.points=[];for(let e=0,s=t.points.length;e<s;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,s=this.points.length;e<s;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,s=t.points.length;e<s;e++){const i=t.points[e];this.points.push(new z().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function _n(c,t,e,s,i){const n=(s-t)*.5,r=(i-e)*.5,o=c*c,a=c*o;return(2*e-2*s+n+r)*a+(-3*e+3*s-2*n-r)*o+n*c+e}function Hr(c,t){const e=1-c;return e*e*t}function Gr(c,t){return 2*(1-c)*c*t}function Xr(c,t){return c*c*t}function Ke(c,t,e,s){return Hr(c,t)+Gr(c,e)+Xr(c,s)}function Zr(c,t){const e=1-c;return e*e*e*t}function Yr(c,t){const e=1-c;return 3*e*e*c*t}function $r(c,t){return 3*(1-c)*c*c*t}function Qr(c,t){return c*c*c*t}function ts(c,t,e,s,i){return Zr(c,t)+Yr(c,e)+$r(c,s)+Qr(c,i)}class Tn extends Rt{constructor(t=new P,e=new P,s=new P,i=new P){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=s,this.v3=i}getPoint(t,e=new P){const s=e,i=this.v0,n=this.v1,r=this.v2,o=this.v3;return s.set(ts(t,i.x,n.x,r.x,o.x),ts(t,i.y,n.y,r.y,o.y)),s}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Cn extends Rt{constructor(t=new z,e=new z,s=new z,i=new z){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=s,this.v3=i}getPoint(t,e=new z){const s=e,i=this.v0,n=this.v1,r=this.v2,o=this.v3;return s.set(ts(t,i.x,n.x,r.x,o.x),ts(t,i.y,n.y,r.y,o.y),ts(t,i.z,n.z,r.z,o.z)),s}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Fn extends Rt{constructor(t=new P,e=new P){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new P){const s=e;return t===1?s.copy(this.v2):(s.copy(this.v2).sub(this.v1),s.multiplyScalar(t).add(this.v1)),s}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new P){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Bn extends Rt{constructor(t=new z,e=new z){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new z){const s=e;return t===1?s.copy(this.v2):(s.copy(this.v2).sub(this.v1),s.multiplyScalar(t).add(this.v1)),s}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new z){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Pn extends Rt{constructor(t=new P,e=new P,s=new P){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=s}getPoint(t,e=new P){const s=e,i=this.v0,n=this.v1,r=this.v2;return s.set(Ke(t,i.x,n.x,r.x),Ke(t,i.y,n.y,r.y)),s}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class En extends Rt{constructor(t=new z,e=new z,s=new z){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=s}getPoint(t,e=new z){const s=e,i=this.v0,n=this.v1,r=this.v2;return s.set(Ke(t,i.x,n.x,r.x),Ke(t,i.y,n.y,r.y),Ke(t,i.z,n.z,r.z)),s}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Rn extends Rt{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new P){const s=e,i=this.points,n=(i.length-1)*t,r=Math.floor(n),o=n-r,a=i[r===0?r:r-1],l=i[r],u=i[r>i.length-2?i.length-1:r+1],h=i[r>i.length-3?i.length-1:r+2];return s.set(_n(o,a.x,l.x,u.x,h.x),_n(o,a.y,l.y,u.y,h.y)),s}copy(t){super.copy(t),this.points=[];for(let e=0,s=t.points.length;e<s;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,s=this.points.length;e<s;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,s=t.points.length;e<s;e++){const i=t.points[e];this.points.push(new P().fromArray(i))}return this}}var Js=Object.freeze({__proto__:null,ArcCurve:Jr,CatmullRomCurve3:An,CubicBezierCurve:Tn,CubicBezierCurve3:Cn,EllipseCurve:Pi,LineCurve:Fn,LineCurve3:Bn,QuadraticBezierCurve:Pn,QuadraticBezierCurve3:En,SplineCurve:Rn});class In extends Rt{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const s=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Js[s](e,t))}return this}getPoint(t,e){const s=t*this.getLength(),i=this.getCurveLengths();let n=0;for(;n<i.length;){if(i[n]>=s){const r=i[n]-s,o=this.curves[n],a=o.getLength(),l=a===0?0:1-r/a;return o.getPointAt(l,e)}n++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let s=0,i=this.curves.length;s<i;s++)e+=this.curves[s].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let s=0;s<=t;s++)e.push(this.getPoint(s/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let s;for(let i=0,n=this.curves;i<n.length;i++){const r=n[i],o=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,a=r.getPoints(o);for(let l=0;l<a.length;l++){const u=a[l];s&&s.equals(u)||(e.push(u),s=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,s=t.curves.length;e<s;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,s=this.curves.length;e<s;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,s=t.curves.length;e<s;e++){const i=t.curves[e];this.curves.push(new Js[i.type]().fromJSON(i))}return this}}class Hs extends In{constructor(t){super(),this.type="Path",this.currentPoint=new P,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,s=t.length;e<s;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const s=new Fn(this.currentPoint.clone(),new P(t,e));return this.curves.push(s),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,s,i){const n=new Pn(this.currentPoint.clone(),new P(t,e),new P(s,i));return this.curves.push(n),this.currentPoint.set(s,i),this}bezierCurveTo(t,e,s,i,n,r){const o=new Tn(this.currentPoint.clone(),new P(t,e),new P(s,i),new P(n,r));return this.curves.push(o),this.currentPoint.set(n,r),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),s=new Rn(e);return this.curves.push(s),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,s,i,n,r){const o=this.currentPoint.x,a=this.currentPoint.y;return this.absarc(t+o,e+a,s,i,n,r),this}absarc(t,e,s,i,n,r){return this.absellipse(t,e,s,s,i,n,r),this}ellipse(t,e,s,i,n,r,o,a){const l=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+l,e+u,s,i,n,r,o,a),this}absellipse(t,e,s,i,n,r,o,a){const l=new Pi(t,e,s,i,n,r,o,a);if(this.curves.length>0){const h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);const u=l.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Oi extends Hs{constructor(t){super(t),this.uuid=Ht(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let s=0,i=this.holes.length;s<i;s++)e[s]=this.holes[s].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,s=t.holes.length;e<s;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,s=this.holes.length;e<s;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,s=t.holes.length;e<s;e++){const i=t.holes[e];this.holes.push(new Hs().fromJSON(i))}return this}}function Kr(c,t,e=2){const s=t&&t.length,i=s?t[0]*e:c.length;let n=Nn(c,0,i,e,!0);const r=[];if(!n||n.next===n.prev)return r;let o,a,l;if(s&&(n=no(c,t,n,e)),c.length>80*e){o=1/0,a=1/0;let u=-1/0,h=-1/0;for(let f=e;f<i;f+=e){const d=c[f],p=c[f+1];d<o&&(o=d),p<a&&(a=p),d>u&&(u=d),p>h&&(h=p)}l=Math.max(u-o,h-a),l=l!==0?32767/l:0}return es(n,r,e,o,a,l,0),r}function Nn(c,t,e,s,i){let n;if(i===xo(c,t,e,s)>0)for(let r=t;r<e;r+=s)n=Dn(r/s|0,c[r],c[r+1],n);else for(let r=e-s;r>=t;r-=s)n=Dn(r/s|0,c[r],c[r+1],n);return n&&Oe(n,n.next)&&(ns(n),n=n.next),n}function ve(c,t){if(!c)return c;t||(t=c);let e=c,s;do if(s=!1,!e.steiner&&(Oe(e,e.next)||$(e.prev,e,e.next)===0)){if(ns(e),e=t=e.prev,e===e.next)break;s=!0}else e=e.next;while(s||e!==t);return t}function es(c,t,e,s,i,n,r){if(!c)return;!r&&n&&co(c,s,i,n);let o=c;for(;c.prev!==c.next;){const a=c.prev,l=c.next;if(n?eo(c,s,i,n):to(c)){t.push(a.i,c.i,l.i),ns(c),c=l.next,o=l.next;continue}if(c=l,c===o){r?r===1?(c=so(ve(c),t),es(c,t,e,s,i,n,2)):r===2&&io(c,t,e,s,i,n):es(ve(c),t,e,s,i,n,1);break}}}function to(c){const t=c.prev,e=c,s=c.next;if($(t,e,s)>=0)return!1;const i=t.x,n=e.x,r=s.x,o=t.y,a=e.y,l=s.y,u=Math.min(i,n,r),h=Math.min(o,a,l),f=Math.max(i,n,r),d=Math.max(o,a,l);let p=s.next;for(;p!==t;){if(p.x>=u&&p.x<=f&&p.y>=h&&p.y<=d&&ss(i,o,n,a,r,l,p.x,p.y)&&$(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function eo(c,t,e,s){const i=c.prev,n=c,r=c.next;if($(i,n,r)>=0)return!1;const o=i.x,a=n.x,l=r.x,u=i.y,h=n.y,f=r.y,d=Math.min(o,a,l),p=Math.min(u,h,f),m=Math.max(o,a,l),g=Math.max(u,h,f),y=Li(d,p,t,e,s),M=Li(m,g,t,e,s);let b=c.prevZ,w=c.nextZ;for(;b&&b.z>=y&&w&&w.z<=M;){if(b.x>=d&&b.x<=m&&b.y>=p&&b.y<=g&&b!==i&&b!==r&&ss(o,u,a,h,l,f,b.x,b.y)&&$(b.prev,b,b.next)>=0||(b=b.prevZ,w.x>=d&&w.x<=m&&w.y>=p&&w.y<=g&&w!==i&&w!==r&&ss(o,u,a,h,l,f,w.x,w.y)&&$(w.prev,w,w.next)>=0))return!1;w=w.nextZ}for(;b&&b.z>=y;){if(b.x>=d&&b.x<=m&&b.y>=p&&b.y<=g&&b!==i&&b!==r&&ss(o,u,a,h,l,f,b.x,b.y)&&$(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;w&&w.z<=M;){if(w.x>=d&&w.x<=m&&w.y>=p&&w.y<=g&&w!==i&&w!==r&&ss(o,u,a,h,l,f,w.x,w.y)&&$(w.prev,w,w.next)>=0)return!1;w=w.nextZ}return!0}function so(c,t){let e=c;do{const s=e.prev,i=e.next.next;!Oe(s,i)&&Ln(s,e,e.next,i)&&is(s,i)&&is(i,s)&&(t.push(s.i,e.i,i.i),ns(e),ns(e.next),e=c=i),e=e.next}while(e!==c);return ve(e)}function io(c,t,e,s,i,n){let r=c;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&fo(r,o)){let a=qn(r,o);r=ve(r,r.next),a=ve(a,a.next),es(r,t,e,s,i,n,0),es(a,t,e,s,i,n,0);return}o=o.next}r=r.next}while(r!==c)}function no(c,t,e,s){const i=[];for(let n=0,r=t.length;n<r;n++){const o=t[n]*s,a=n<r-1?t[n+1]*s:c.length,l=Nn(c,o,a,s,!1);l===l.next&&(l.steiner=!0),i.push(uo(l))}i.sort(ro);for(let n=0;n<i.length;n++)e=oo(i[n],e);return e}function ro(c,t){let e=c.x-t.x;if(e===0&&(e=c.y-t.y,e===0)){const s=(c.next.y-c.y)/(c.next.x-c.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=s-i}return e}function oo(c,t){const e=ao(c,t);if(!e)return t;const s=qn(e,c);return ve(s,s.next),ve(e,e.next)}function ao(c,t){let e=t;const s=c.x,i=c.y;let n=-1/0,r;if(Oe(c,e))return e;do{if(Oe(c,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){const h=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=s&&h>n&&(n=h,r=e.x<e.next.x?e:e.next,h===s))return r}e=e.next}while(e!==t);if(!r)return null;const o=r,a=r.x,l=r.y;let u=1/0;e=r;do{if(s>=e.x&&e.x>=a&&s!==e.x&&On(i<l?s:n,i,a,l,i<l?n:s,i,e.x,e.y)){const h=Math.abs(i-e.y)/(s-e.x);is(e,c)&&(h<u||h===u&&(e.x>r.x||e.x===r.x&&lo(r,e)))&&(r=e,u=h)}e=e.next}while(e!==o);return r}function lo(c,t){return $(c.prev,c,t.prev)<0&&$(t.next,c,c.next)<0}function co(c,t,e,s){let i=c;do i.z===0&&(i.z=Li(i.x,i.y,t,e,s)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==c);i.prevZ.nextZ=null,i.prevZ=null,ho(i)}function ho(c){let t,e=1;do{let s=c,i;c=null;let n=null;for(t=0;s;){t++;let r=s,o=0;for(let l=0;l<e&&(o++,r=r.nextZ,!!r);l++);let a=e;for(;o>0||a>0&&r;)o!==0&&(a===0||!r||s.z<=r.z)?(i=s,s=s.nextZ,o--):(i=r,r=r.nextZ,a--),n?n.nextZ=i:c=i,i.prevZ=n,n=i;s=r}n.nextZ=null,e*=2}while(t>1);return c}function Li(c,t,e,s,i){return c=(c-e)*i|0,t=(t-s)*i|0,c=(c|c<<8)&16711935,c=(c|c<<4)&252645135,c=(c|c<<2)&858993459,c=(c|c<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,c|t<<1}function uo(c){let t=c,e=c;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==c);return e}function On(c,t,e,s,i,n,r,o){return(i-r)*(t-o)>=(c-r)*(n-o)&&(c-r)*(s-o)>=(e-r)*(t-o)&&(e-r)*(n-o)>=(i-r)*(s-o)}function ss(c,t,e,s,i,n,r,o){return!(c===r&&t===o)&&On(c,t,e,s,i,n,r,o)}function fo(c,t){return c.next.i!==t.i&&c.prev.i!==t.i&&!po(c,t)&&(is(c,t)&&is(t,c)&&mo(c,t)&&($(c.prev,c,t.prev)||$(c,t.prev,t))||Oe(c,t)&&$(c.prev,c,c.next)>0&&$(t.prev,t,t.next)>0)}function $(c,t,e){return(t.y-c.y)*(e.x-t.x)-(t.x-c.x)*(e.y-t.y)}function Oe(c,t){return c.x===t.x&&c.y===t.y}function Ln(c,t,e,s){const i=Xs($(c,t,e)),n=Xs($(c,t,s)),r=Xs($(e,s,c)),o=Xs($(e,s,t));return!!(i!==n&&r!==o||i===0&&Gs(c,e,t)||n===0&&Gs(c,s,t)||r===0&&Gs(e,c,s)||o===0&&Gs(e,t,s))}function Gs(c,t,e){return t.x<=Math.max(c.x,e.x)&&t.x>=Math.min(c.x,e.x)&&t.y<=Math.max(c.y,e.y)&&t.y>=Math.min(c.y,e.y)}function Xs(c){return c>0?1:c<0?-1:0}function po(c,t){let e=c;do{if(e.i!==c.i&&e.next.i!==c.i&&e.i!==t.i&&e.next.i!==t.i&&Ln(e,e.next,c,t))return!0;e=e.next}while(e!==c);return!1}function is(c,t){return $(c.prev,c,c.next)<0?$(c,t,c.next)>=0&&$(c,c.prev,t)>=0:$(c,t,c.prev)<0||$(c,c.next,t)<0}function mo(c,t){let e=c,s=!1;const i=(c.x+t.x)/2,n=(c.y+t.y)/2;do e.y>n!=e.next.y>n&&e.next.y!==e.y&&i<(e.next.x-e.x)*(n-e.y)/(e.next.y-e.y)+e.x&&(s=!s),e=e.next;while(e!==c);return s}function qn(c,t){const e=qi(c.i,c.x,c.y),s=qi(t.i,t.x,t.y),i=c.next,n=t.prev;return c.next=t,t.prev=c,e.next=i,i.prev=e,s.next=e,e.prev=s,n.next=s,s.prev=n,s}function Dn(c,t,e,s){const i=qi(c,t,e);return s?(i.next=s.next,i.prev=s,s.next.prev=i,s.next=i):(i.prev=i,i.next=i),i}function ns(c){c.next.prev=c.prev,c.prev.next=c.next,c.prevZ&&(c.prevZ.nextZ=c.nextZ),c.nextZ&&(c.nextZ.prevZ=c.prevZ)}function qi(c,t,e){return{i:c,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function xo(c,t,e,s){let i=0;for(let n=t,r=e-s;n<e;n+=s)i+=(c[r]-c[n])*(c[n+1]+c[r+1]),r=n;return i}class go{static triangulate(t,e,s=2){return Kr(t,e,s)}}class Le{static area(t){const e=t.length;let s=0;for(let i=e-1,n=0;n<e;i=n++)s+=t[i].x*t[n].y-t[n].x*t[i].y;return s*.5}static isClockWise(t){return Le.area(t)<0}static triangulateShape(t,e){const s=[],i=[],n=[];Vn(t),Wn(s,t);let r=t.length;e.forEach(Vn);for(let a=0;a<e.length;a++)i.push(r),r+=e[a].length,Wn(s,e[a]);const o=go.triangulate(s,i);for(let a=0;a<o.length;a+=3)n.push(o.slice(a,a+3));return n}}function Vn(c){const t=c.length;t>2&&c[t-1].equals(c[0])&&c.pop()}function Wn(c,t){for(let e=0;e<t.length;e++)c.push(t[e].x),c.push(t[e].y)}class Zs extends st{constructor(t=new Oi([new P(.5,.5),new P(-.5,.5),new P(-.5,-.5),new P(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const s=this,i=[],n=[];for(let o=0,a=t.length;o<a;o++){const l=t[o];r(l)}this.setAttribute("position",new D(i,3)),this.setAttribute("uv",new D(n,2)),this.computeVertexNormals();function r(o){const a=[],l=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1;let f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:d-.1,m=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3;const y=e.extrudePath,M=e.UVGenerator!==void 0?e.UVGenerator:yo;let b,w=!1,S,k,A,_;y&&(b=y.getSpacedPoints(u),w=!0,f=!1,S=y.computeFrenetFrames(u,!1),k=new z,A=new z,_=new z),f||(g=0,d=0,p=0,m=0);const E=o.extractPoints(l);let N=E.shape;const O=E.holes;if(!Le.isClockWise(N)){N=N.reverse();for(let T=0,F=O.length;T<F;T++){const B=O[T];Le.isClockWise(B)&&(O[T]=B.reverse())}}function U(T){const B=10000000000000001e-36;let I=T[0];for(let R=1;R<=T.length;R++){const V=R%T.length,L=T[V],Z=L.x-I.x,K=L.y-I.y,lt=Z*Z+K*K,vt=Math.max(Math.abs(L.x),Math.abs(L.y),Math.abs(I.x),Math.abs(I.y)),Me=B*vt*vt;if(lt<=Me){T.splice(V,1),R--;continue}I=L}}U(N),O.forEach(U);const G=O.length,J=N;for(let T=0;T<G;T++){const F=O[T];N=N.concat(F)}function at(T,F,B){return F||console.error("THREE.ExtrudeGeometry: vec does not exist"),T.clone().addScaledVector(F,B)}const ut=N.length;function Lt(T,F,B){let I,R,V;const L=T.x-F.x,Z=T.y-F.y,K=B.x-T.x,lt=B.y-T.y,vt=L*L+Z*Z,Me=L*lt-Z*K;if(Math.abs(Me)>Number.EPSILON){const wt=Math.sqrt(vt),rr=Math.sqrt(K*K+lt*lt),or=F.x-Z/wt,ar=F.y+L/wt,Ya=B.x-lt/rr,$a=B.y+K/rr,lr=((Ya-or)*lt-($a-ar)*K)/(L*lt-Z*K);I=or+L*lr-T.x,R=ar+Z*lr-T.y;const cr=I*I+R*R;if(cr<=2)return new P(I,R);V=Math.sqrt(cr/2)}else{let wt=!1;L>Number.EPSILON?K>Number.EPSILON&&(wt=!0):L<-Number.EPSILON?K<-Number.EPSILON&&(wt=!0):Math.sign(Z)===Math.sign(lt)&&(wt=!0),wt?(I=-Z,R=L,V=Math.sqrt(vt)):(I=L,R=Z,V=Math.sqrt(vt/2))}return new P(I/V,R/V)}const tt=[];for(let T=0,F=J.length,B=F-1,I=T+1;T<F;T++,B++,I++)B===F&&(B=0),I===F&&(I=0),tt[T]=Lt(J[T],J[B],J[I]);const ot=[];let et,qt=tt.concat();for(let T=0,F=G;T<F;T++){const B=O[T];et=[];for(let I=0,R=B.length,V=R-1,L=I+1;I<R;I++,V++,L++)V===R&&(V=0),L===R&&(L=0),et[I]=Lt(B[I],B[V],B[L]);ot.push(et),qt=qt.concat(et)}let _t;if(g===0)_t=Le.triangulateShape(J,O);else{const T=[],F=[];for(let B=0;B<g;B++){const I=B/g,R=d*Math.cos(I*Math.PI/2),V=p*Math.sin(I*Math.PI/2)+m;for(let L=0,Z=J.length;L<Z;L++){const K=at(J[L],tt[L],V);ee(K.x,K.y,-R),I===0&&T.push(K)}for(let L=0,Z=G;L<Z;L++){const K=O[L];et=ot[L];const lt=[];for(let vt=0,Me=K.length;vt<Me;vt++){const wt=at(K[vt],et[vt],V);ee(wt.x,wt.y,-R),I===0&&lt.push(wt)}I===0&&F.push(lt)}}_t=Le.triangulateShape(T,F)}const Ue=_t.length,fs=p+m;for(let T=0;T<ut;T++){const F=f?at(N[T],qt[T],fs):N[T];w?(A.copy(S.normals[0]).multiplyScalar(F.x),k.copy(S.binormals[0]).multiplyScalar(F.y),_.copy(b[0]).add(A).add(k),ee(_.x,_.y,_.z)):ee(F.x,F.y,0)}for(let T=1;T<=u;T++)for(let F=0;F<ut;F++){const B=f?at(N[F],qt[F],fs):N[F];w?(A.copy(S.normals[T]).multiplyScalar(B.x),k.copy(S.binormals[T]).multiplyScalar(B.y),_.copy(b[T]).add(A).add(k),ee(_.x,_.y,_.z)):ee(B.x,B.y,h/u*T)}for(let T=g-1;T>=0;T--){const F=T/g,B=d*Math.cos(F*Math.PI/2),I=p*Math.sin(F*Math.PI/2)+m;for(let R=0,V=J.length;R<V;R++){const L=at(J[R],tt[R],I);ee(L.x,L.y,h+B)}for(let R=0,V=O.length;R<V;R++){const L=O[R];et=ot[R];for(let Z=0,K=L.length;Z<K;Z++){const lt=at(L[Z],et[Z],I);w?ee(lt.x,lt.y+b[u-1].y,b[u-1].x+B):ee(lt.x,lt.y,h+B)}}}Ga(),Xa();function Ga(){const T=i.length/3;if(f){let F=0,B=ut*F;for(let I=0;I<Ue;I++){const R=_t[I];si(R[2]+B,R[1]+B,R[0]+B)}F=u+g*2,B=ut*F;for(let I=0;I<Ue;I++){const R=_t[I];si(R[0]+B,R[1]+B,R[2]+B)}}else{for(let F=0;F<Ue;F++){const B=_t[F];si(B[2],B[1],B[0])}for(let F=0;F<Ue;F++){const B=_t[F];si(B[0]+ut*u,B[1]+ut*u,B[2]+ut*u)}}s.addGroup(T,i.length/3-T,0)}function Xa(){const T=i.length/3;let F=0;nr(J,F),F+=J.length;for(let B=0,I=O.length;B<I;B++){const R=O[B];nr(R,F),F+=R.length}s.addGroup(T,i.length/3-T,1)}function nr(T,F){let B=T.length;for(;--B>=0;){const I=B;let R=B-1;R<0&&(R=T.length-1);for(let V=0,L=u+g*2;V<L;V++){const Z=ut*V,K=ut*(V+1),lt=F+I+Z,vt=F+R+Z,Me=F+R+K,wt=F+I+K;Za(lt,vt,Me,wt)}}}function ee(T,F,B){a.push(T),a.push(F),a.push(B)}function si(T,F,B){se(T),se(F),se(B);const I=i.length/3,R=M.generateTopUV(s,i,I-3,I-2,I-1);ie(R[0]),ie(R[1]),ie(R[2])}function Za(T,F,B,I){se(T),se(F),se(I),se(F),se(B),se(I);const R=i.length/3,V=M.generateSideWallUV(s,i,R-6,R-3,R-2,R-1);ie(V[0]),ie(V[1]),ie(V[3]),ie(V[1]),ie(V[2]),ie(V[3])}function se(T){i.push(a[T*3+0]),i.push(a[T*3+1]),i.push(a[T*3+2])}function ie(T){n.push(T.x),n.push(T.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,s=this.parameters.options;return bo(e,s,t)}static fromJSON(t,e){const s=[];for(let n=0,r=t.shapes.length;n<r;n++){const o=e[t.shapes[n]];s.push(o)}const i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Js[i.type]().fromJSON(i)),new Zs(s,t.options)}}const yo={generateTopUV:function(c,t,e,s,i){const n=t[e*3],r=t[e*3+1],o=t[s*3],a=t[s*3+1],l=t[i*3],u=t[i*3+1];return[new P(n,r),new P(o,a),new P(l,u)]},generateSideWallUV:function(c,t,e,s,i,n){const r=t[e*3],o=t[e*3+1],a=t[e*3+2],l=t[s*3],u=t[s*3+1],h=t[s*3+2],f=t[i*3],d=t[i*3+1],p=t[i*3+2],m=t[n*3],g=t[n*3+1],y=t[n*3+2];return Math.abs(o-u)<Math.abs(r-l)?[new P(r,1-a),new P(l,1-h),new P(f,1-p),new P(m,1-y)]:[new P(o,1-a),new P(u,1-h),new P(d,1-p),new P(g,1-y)]}};function bo(c,t,e){if(e.shapes=[],Array.isArray(c))for(let s=0,i=c.length;s<i;s++){const n=c[s];e.shapes.push(n.uuid)}else e.shapes.push(c.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class mt extends st{constructor(t=1,e=1,s=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:s,heightSegments:i};const n=t/2,r=e/2,o=Math.floor(s),a=Math.floor(i),l=o+1,u=a+1,h=t/o,f=e/a,d=[],p=[],m=[],g=[];for(let y=0;y<u;y++){const M=y*f-r;for(let b=0;b<l;b++){const w=b*h-n;p.push(w,-M,0),m.push(0,0,1),g.push(b/o),g.push(1-y/a)}}for(let y=0;y<a;y++)for(let M=0;M<o;M++){const b=M+l*y,w=M+l*(y+1),S=M+1+l*(y+1),k=M+1+l*y;d.push(b,w,k),d.push(w,S,k)}this.setIndex(d),this.setAttribute("position",new D(p,3)),this.setAttribute("normal",new D(m,3)),this.setAttribute("uv",new D(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new mt(t.width,t.height,t.widthSegments,t.heightSegments)}}class qe extends st{constructor(t=1,e=32,s=16,i=0,n=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:s,phiStart:i,phiLength:n,thetaStart:r,thetaLength:o},e=Math.max(3,Math.floor(e)),s=Math.max(2,Math.floor(s));const a=Math.min(r+o,Math.PI);let l=0;const u=[],h=new z,f=new z,d=[],p=[],m=[],g=[];for(let y=0;y<=s;y++){const M=[],b=y/s;let w=0;y===0&&r===0?w=.5/e:y===s&&a===Math.PI&&(w=-.5/e);for(let S=0;S<=e;S++){const k=S/e;h.x=-t*Math.cos(i+k*n)*Math.sin(r+b*o),h.y=t*Math.cos(r+b*o),h.z=t*Math.sin(i+k*n)*Math.sin(r+b*o),p.push(h.x,h.y,h.z),f.copy(h).normalize(),m.push(f.x,f.y,f.z),g.push(k+w,1-b),M.push(l++)}u.push(M)}for(let y=0;y<s;y++)for(let M=0;M<e;M++){const b=u[y][M+1],w=u[y][M],S=u[y+1][M],k=u[y+1][M+1];(y!==0||r>0)&&d.push(b,w,k),(y!==s-1||a<Math.PI)&&d.push(w,S,k)}this.setIndex(d),this.setAttribute("position",new D(p,3)),this.setAttribute("normal",new D(m,3)),this.setAttribute("uv",new D(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new qe(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Di extends st{constructor(t=new En(new z(-1,-1,0),new z(-1,1,0),new z(1,1,0)),e=64,s=1,i=8,n=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:s,radialSegments:i,closed:n};const r=t.computeFrenetFrames(e,n);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;const o=new z,a=new z,l=new P;let u=new z;const h=[],f=[],d=[],p=[];m(),this.setIndex(p),this.setAttribute("position",new D(h,3)),this.setAttribute("normal",new D(f,3)),this.setAttribute("uv",new D(d,2));function m(){for(let b=0;b<e;b++)g(b);g(n===!1?e:0),M(),y()}function g(b){u=t.getPointAt(b/e,u);const w=r.normals[b],S=r.binormals[b];for(let k=0;k<=i;k++){const A=k/i*Math.PI*2,_=Math.sin(A),E=-Math.cos(A);a.x=E*w.x+_*S.x,a.y=E*w.y+_*S.y,a.z=E*w.z+_*S.z,a.normalize(),f.push(a.x,a.y,a.z),o.x=u.x+s*a.x,o.y=u.y+s*a.y,o.z=u.z+s*a.z,h.push(o.x,o.y,o.z)}}function y(){for(let b=1;b<=e;b++)for(let w=1;w<=i;w++){const S=(i+1)*(b-1)+(w-1),k=(i+1)*b+(w-1),A=(i+1)*b+w,_=(i+1)*(b-1)+w;p.push(S,k,_),p.push(k,A,_)}}function M(){for(let b=0;b<=e;b++)for(let w=0;w<=i;w++)l.x=b/e,l.y=w/i,d.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Di(new Js[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}class vo extends Es{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}}class Kt extends st{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){const t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}}class wo extends qr{constructor(t,e,s=1){super(t,e),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}clone(t){const e=super.clone(t);return e.meshPerAttribute=this.meshPerAttribute,e}toJSON(t){const e=super.toJSON(t);return e.isInstancedInterleavedBuffer=!0,e.meshPerAttribute=this.meshPerAttribute,e}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");const rs=new z;function At(c,t,e,s,i,n){const r=2*Math.PI*i/4,o=Math.max(n-2*i,0),a=Math.PI/4;rs.copy(t),rs[s]=0,rs.normalize();const l=.5*r/(r+o),u=1-rs.angleTo(c)/a;return Math.sign(rs[e])===1?u*l:o/(r+o)+l+l*(1-u)}class Vi extends be{constructor(t=1,e=1,s=1,i=2,n=.1){const r=i*2+1;if(n=Math.min(t/2,e/2,s/2,n),super(1,1,1,r,r,r),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:s,segments:i,radius:n},r===1)return;const o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;const a=new z,l=new z,u=new z(t,e,s).divideScalar(2).subScalar(n),h=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,p=h.length/6,m=new z,g=.5/r;for(let y=0,M=0;y<h.length;y+=3,M+=2)switch(a.fromArray(h,y),l.copy(a),l.x-=Math.sign(l.x)*g,l.y-=Math.sign(l.y)*g,l.z-=Math.sign(l.z)*g,l.normalize(),h[y+0]=u.x*Math.sign(a.x)+l.x*n,h[y+1]=u.y*Math.sign(a.y)+l.y*n,h[y+2]=u.z*Math.sign(a.z)+l.z*n,f[y+0]=l.x,f[y+1]=l.y,f[y+2]=l.z,Math.floor(y/p)){case 0:m.set(1,0,0),d[M+0]=At(m,l,"z","y",n,s),d[M+1]=1-At(m,l,"y","z",n,e);break;case 1:m.set(-1,0,0),d[M+0]=1-At(m,l,"z","y",n,s),d[M+1]=1-At(m,l,"y","z",n,e);break;case 2:m.set(0,1,0),d[M+0]=1-At(m,l,"x","z",n,t),d[M+1]=At(m,l,"z","x",n,s);break;case 3:m.set(0,-1,0),d[M+0]=1-At(m,l,"x","z",n,t),d[M+1]=1-At(m,l,"z","x",n,s);break;case 4:m.set(0,0,1),d[M+0]=1-At(m,l,"x","y",n,t),d[M+1]=1-At(m,l,"y","x",n,e);break;case 5:m.set(0,0,-1),d[M+0]=At(m,l,"x","y",n,t),d[M+1]=1-At(m,l,"y","x",n,e);break}}static fromJSON(t){return new Vi(t.width,t.height,t.depth,t.segments,t.radius)}}function Mo(c,t=!1){const e=c[0].index!==null,s=new Set(Object.keys(c[0].attributes)),i=new Set(Object.keys(c[0].morphAttributes)),n={},r={},o=c[0].morphTargetsRelative,a=new st;let l=0;for(let u=0;u<c.length;++u){const h=c[u];let f=0;if(e!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const d in h.attributes){if(!s.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+d+'" attribute exists among all geometries, or in none of them.'),null;n[d]===void 0&&(n[d]=[]),n[d].push(h.attributes[d]),f++}if(f!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const d in h.morphAttributes){if(!i.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;r[d]===void 0&&(r[d]=[]),r[d].push(h.morphAttributes[d])}if(t){let d;if(e)d=h.index.count;else if(h.attributes.position!==void 0)d=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;a.addGroup(l,d,u),l+=d}}if(e){let u=0;const h=[];for(let f=0;f<c.length;++f){const d=c[f].index;for(let p=0;p<d.count;++p)h.push(d.getX(p)+u);u+=c[f].attributes.position.count}a.setIndex(h)}for(const u in n){const h=Un(n[u]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;a.setAttribute(u,h)}for(const u in r){const h=r[u][0].length;if(h===0)break;a.morphAttributes=a.morphAttributes||{},a.morphAttributes[u]=[];for(let f=0;f<h;++f){const d=[];for(let m=0;m<r[u].length;++m)d.push(r[u][m][f]);const p=Un(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;a.morphAttributes[u].push(p)}}return a}function Un(c){let t,e,s,i=-1,n=0;for(let l=0;l<c.length;++l){const u=c[l];if(t===void 0&&(t=u.array.constructor),t!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=u.itemSize),e!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(s===void 0&&(s=u.normalized),s!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=u.gpuType),i!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;n+=u.count*e}const r=new t(n),o=new Et(r,e,s);let a=0;for(let l=0;l<c.length;++l){const u=c[l];if(u.isInterleavedBufferAttribute){const h=a/e;for(let f=0,d=u.count;f<d;f++)for(let p=0;p<e;p++){const m=u.getComponent(f,p);o.setComponent(f+h,p,m)}}else r.set(u.array,a);a+=u.count*e}return i!==void 0&&(o.gpuType=i),o}let It;function zo(){if(It)return It;const c=512,t=new Uint8Array(c*c*4);let e=968421;const s=()=>(e=Math.imul(1664525,e)+1013904223>>>0)/4294967296,i=Float32Array.from({length:c},()=>s()),n=Float32Array.from({length:c*16},()=>s());for(let r=0;r<c;r++)for(let o=0;o<c;o++){const a=(r*c+o)*4,l=o/32,u=r/32,h=Math.floor(l),f=l-h,d=r*16,p=(1-f)*n[d+h]+f*n[d+(h+1)%16],m=s(),g=m>.997?1:m<.002?0:.23+.51*m,M=(Math.floor(l*2)+Math.floor(u*2))%2?l:u;t[a]=Math.min(255,255*(.33*i[r]+.54*p+.13*g)),t[a+1]=255*(.28*i[r]+.32*p+.19+.165*Math.sin(r*.392699+Math.sin(o*.024543))),t[a+2]=255*g,t[a+3]=255*(.46-.28*Math.cos(M*Math.PI*4)+.084*Math.cos(M*Math.PI*24)+.15*m)}return It=new Bs(t,c,c),It.wrapS=It.wrapT=1e3,It.minFilter=1008,It.magFilter=1006,It.generateMipmaps=!0,It.anisotropy=4,It.needsUpdate=!0,It}const Ut=`
uniform sampler2D uShadow, uSurface;
uniform mat4 uLightMap;
uniform float uPenumbra;
float visibility(vec3 p,vec3 n){
  if(uPenumbra==0.)return 1.;
  vec3 l=(uLightMap*vec4(p+n*.006,1.)).xyz*.5+.5;
  float fade=smoothstep(.47,.5,max(abs(l.x-.5),abs(l.y-.5)));
  if(fade>=1.)return 1.;
  float light=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    float d=texture2D(uShadow,l.xy+vec2(float(x),float(y))*uPenumbra).r;
    light+=smoothstep(-.00061,.00001,d-l.z+.00024);
  }
  return mix(light/9.,1.,fade);
}
float pow5(float x){float q=x*x;return q*q*x;}
vec3 schlick(vec3 f0,float v){return f0+(1.-f0)*pow5(1.-sat(v));}
float stripPanel(float x,float w,float k) {
  return (1.-smoothstep(w-k,w+k,abs(x)))*w/(w+max(0.,k-w)*.56);
}
// Linear radiance in a stage with a large white overhead silk, black flags,
// a cool pair of tall edge lights and narrow copper-colored kickers.
vec3 environment(vec3 r, float rough) {
  float k=.006+.42*rough*rough;
  float upper=smoothstep(.06,.93,r.y);
  vec3 light=mix(vec3(.011,.016,.023),vec3(.24,.293,.351),upper);
  float card=r.z+.21*r.x-.308;
  float edge=abs(card);
  float g=stripPanel(card,.238,k*1.52)*upper;
  light+=vec3(.80,.902,1.)*g*(.306+1.83*sat(-r.x+.065));
  light+=vec3(1.,.974,.888)*stripPanel(edge-.267,.009,k)*upper*3.4;
  light+=vec3(.8,.885,1.)*stripPanel(r.z+.44,.108,k)*upper*2.65;
  float left=r.z-.24*r.y-.136;
  float west=smoothstep(.18,.82,-r.x);
  light+=vec3(.44,.76,1.)*west*(stripPanel(left,.068,k)*3.86+
    stripPanel(left-.112,.016,k)*5.1+gauss((left+.11)*2.8)*.48);
  float east=smoothstep(.12,.76,r.x);
  float right=r.z+.54+.148*r.y;
  light+=vec3(1.,.655,.361)*east*(stripPanel(right,.113,k)*4.25+stripPanel(right+.164,.019,k)*4.7);
  light+=vec3(1.,.865,.736)*east*stripPanel(r.z-.405-.12*r.y,.074,k)*1.6;
  float rear=smoothstep(.14,.88,r.z);
  float cut=r.y-.13*r.x-.405;
  light+=vec3(.63,.802,1.)*rear*(stripPanel(cut,.058,k)*2.4+stripPanel(cut-.105,.008,k)*4.1);
  light+=vec3(.33,.41,.536)*(stripPanel(r.y+.39+.23*r.x,.062,k)*.8+gauss((r.y+.61)*3.2)*.084);
  light+=vec3(.773,.831,.861)*stripPanel(r.x-.176*r.y+.712,.024,k)*rear*.99;
  // A black strip on the softbox breaks up long reflections in the metal.
  light*=1.-.85*stripPanel(r.x+.11,.044,k)*upper;
  return light*(1.-rough*.43);
}

// Trowbridge-Reitz distribution with correlated Smith visibility. The
// softbox solid angle sets the minimum width even on the polished surfaces.
vec3 ggx(vec3 n,vec3 v,vec3 l,vec3 f0,float rough,float source) {
  vec3 h=normalize(v+l);
  float nl=sat(dot(n,l)),nv=max(.002,dot(n,v));
  float nh=sat(dot(n,h)),vh=sat(dot(v,h));
  float a=rough*rough;
  float a2=max(.0004,a*a+source);
  float d=nh*nh*(a2-1.)+1.;
  float D=a2/(3.14159265*d*d);
  float smith=.5/max(.00001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  return schlick(f0,vh)*D*smith*nl;
}
vec3 tangentOf(vec3 n){
  return normalize(cross(abs(n.y)<.95?vec3(0,1,0):vec3(0,0,1),n));
}
vec3 polish(vec3 n, vec4 s, float k){
  vec3 t=tangentOf(n);
  return normalize(n+k*(t*(s.b-.49)*.42+cross(t,n)*((s.r-.5)*1.37+(s.g-.5)*.68)));
}
vec3 metal(vec3 base,vec3 n,vec3 v,vec3 p,float rough,float metallic) {
  float a=clamp(rough,.068,.98), m=sat(metallic);
  base=clamp(base,0.,1.);
  float lit=visibility(p,n);
  vec3 N=normalize(uBasis*n),V=normalize(uBasis*v);
  vec3 key=normalize(vec3(-.43,.52,.83));
  vec3 rim=normalize(vec3(.72,.57,-.72));
  vec3 side=normalize(vec3(-.69,.055,-.76));
  vec3 f0=mix(vec3(.037),base,m);
  vec3 diffuse=base*(1.-m)*.31831;
  vec3 incident=vec3(.315,.39,.49)*(.67+.42*max(N.y,0.));
  incident+=vec3(3.06,3.304,3.5)*sat(dot(N,key))*lit;
  incident+=vec3(2.63,1.54,.88)*sat(dot(N,rim));
  vec3 reflected=reflect(-V,N);
  // Finite size of the studio gives parallax across long coplanar faces.
  vec3 r=normalize(reflected+.052*clamp(uBasis*p,vec3(-7.),vec3(7.)));
  vec3 env=environment(r,a);
  vec3 spec=env*schlick(f0,abs(dot(N,V)))*(.93-.25*a);
  spec+=ggx(N,V,key,f0,a,.027)*vec3(.91,1.,1.1)*lit;
  spec+=ggx(N,V,rim,f0,a,.017)*vec3(1.26,.845,.50);
  spec+=ggx(N,V,side,f0,a,.038)*vec3(.372,.676,1.12);
  // A grazing skylight still reaches the deeply shadowed cuts.
  vec3 scatter=base*(.038+.036*sat(N.y))*m;
  return diffuse*incident+(spec+scatter)*(.148+.852*lit);
}
`,De=[26,10,100,300,100,1e11/(260*100*300*100)],Wi=[1];for(const c of De)Wi.push(c*Wi.at(-1));const Ys=Wi.map(Math.log),So=Ys.at(-1),ko=[0,4.82,8.63,13.68,19.52,24.49,30],Ao={distance:11.78},_o=.147,To=1/De[1],jn=[-1.066,.344,0],Ui=[-.223,.278,-.223],Jn=[-.21,-.108,0],he=.453,Hn=[{anchor:[0,0,1.495],yaw:.145,pitch:.049,inner:.096,r:54},{anchor:jn.map((c,t)=>c*To+(t===1?_o:0)),yaw:.184,pitch:.934,inner:.099,r:26},{anchor:jn,yaw:.184,pitch:.934,inner:.091,r:8},{anchor:Ui,yaw:.184,pitch:.934,inner:.012,r:32},{anchor:[0,0,.938],yaw:.318,pitch:.228,inner:.063,r:20},{anchor:[0,0,0],yaw:-.322,pitch:.132,inner:.29,r:56},{anchor:Jn,yaw:-.238,pitch:.071,inner:0,r:he*De[5]+.1}];function Gn(c,t){const e=c.length,s=c.slice(1).map((o,a)=>o-c[a]),i=s.map((o,a)=>(t[a+1]-t[a])/o),n=Array(e).fill(0),r=Array(e).fill(0);for(let o=1;o<e-1;o++){const a=2*(s[o-1]+s[o])-s[o-1]*r[o-1];r[o]=s[o]/a,n[o]=(6*(i[o]-i[o-1])-s[o-1]*n[o-1])/a}for(let o=e-2;o>0;o--)n[o]-=r[o]*n[o+1];return o=>{if(o<=c[0])return t[0];if(o>=c[e-1])return t[e-1];let a=0;for(;o>c[a+1];)a++;const l=(o-c[a])/s[a],u=1-l;return u*t[a]+l*t[a+1]+s[a]*s[a]/6*((u*u*u-u)*n[a]+(l*l*l-l)*n[a+1])}}Gn([0,1,2,3,4,5,6],Ys),Gn([...ko.slice(0,6),27.94,30],[...Ys.slice(0,6),Ys[5]+Math.log(Ao.distance/he),So]);const Xn=`
vec3 peWaves(float t){
  vec3 x=(t-vec3(2.,7.4,10.93))*vec3(.897,1.251,1.384);
  return exp2(-x*x);
}
`,Co=Xn+`
vec3 inCell(vec3 pos){
  return (pos-vec3(${Ui.join(",")}))*${De[3].toFixed(1)};
}
vec3 logicLight(vec2 q, float phase, float burst, out float power){
  vec2 bank=floor(q/12.+.5),local=q-12.*bank;
  float a=hash(bank+vec2(93,109));
  float shift=(q.x+q.y)*.0173;
  // Age of element (5,5) = (7.2 t + 14) - 5 - 5.
  float time=uTime*7.2+4.;
  vec3 event=peWaves(mod(time-shift,18.));
  float feed=event.x+.66*event.y;
  float carry=event.z;
  float scan=gauss((fract(time*.31-.056*(bank.x+bank.y)-.009*(local.x+local.y))-.5)*8.7);
  float pulse=gauss((fract(time*.145+.12*phase-shift*.38)-.5)*15.);
  float micro=gauss((fract(time*.39+a*.37-.017*local.x+.006*local.y)-.5)*11.);
  float arrival=gauss(length(local-vec2(a*5.-2.4,1.5))*1.37);
  vec3 cool=mix(vec3(.043,.347,.771),vec3(.029,.71,1.12),a);
  vec3 heat=vec3(1.31,.438,.063);
  float x=.057+feed*(.712+.527*a)+(.31+.68*a)*scan*.875;
  float y=carry*(.739+.395*a)+pulse*.287+burst;
  power=max(feed,carry)+.287*scan;
  vec3 outLight=cool*x+heat*y;
  outLight+=vec3(.865,.926,1.)*micro*(.031+power*.184+arrival*2.89);
  return outLight;
}
`,ue=c=>Object.fromEntries(Object.entries(c).map(([t,e])=>[t,{value:e}])),ht=`
uniform float uTime, uVoltage, uBurst, uAge, uGate, uFocus, uMist, uIndex;
uniform float uBiasTime,uKick,uSamplePhase;
uniform vec3 uFog,uEye;
uniform mat3 uBasis;
uniform mat4 uLocalView;
uniform int uMode;
uniform vec2 uSize;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 f=fract(p); p=floor(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),
             mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
}
float gauss(float x){return exp2(-x*x);}
float burstAt(float x){
  float d=x-uAge*.84+.1;
  return (gauss(11.37*d)*.89+.11*gauss(7.1*(d+.077)))*uBurst;
}
vec3 foggy(vec3 col, float z) {
  float dz=max(0.,z-uFocus+min(2.35,uFocus*.22));
  float amount=1.-exp(-uMist*dz*dz);
  return mix(col,uFog,amount);
}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
`,rt=ht+`
uniform mat4 uInverseFrame;
uniform float uUnit;
mat4 partModel(){ return uInverseFrame*modelMatrix; }
vec4 toClip(vec4 localView){
  return projectionMatrix*vec4(localView.xyz*uUnit,localView.w);
}
`,we=`
float lineAA(float d, float w){
  float aa=max(fwidth(d)*.62,.00001);
  return 1.-smoothstep(w-aa,w+aa,abs(d));
}
`,Fo=rt+`
attribute vec4 aTint;
attribute vec4 aFinish;
// Constant per instance. Perspective interpolation of sliver triangles can
// give even identical endpoint values a negative sign on software WebGL.
flat varying vec4 vTint, vFinish;
flat varying vec3 vHalf;
varying vec3 vWorld,vNormal,vLocal;
varying float vDepth;
varying vec2 vUv;
void main(){
  vTint=aTint; vFinish=aFinish; vUv=uv;
  vec3 P=position, N=normal;
  #ifdef USE_INSTANCING
    mat3 B=mat3(instanceMatrix);
    vec3 sc=vec3(length(B[0]),length(B[1]),length(B[2]));
    B[0]/=sc.x; B[1]/=sc.y; B[2]/=sc.z;
    vHalf=sc*.5;
    #ifdef MACHINED
      float fillet=min(aFinish.w,min(vHalf.x,min(vHalf.y,vHalf.z))*.98);
      P=sign(position)*(vHalf-fillet)+normal*fillet;
    #else
      P*=sc;
    #endif
    vLocal=P;
    P=B*P+instanceMatrix[3].xyz;
    N=B*N;
  #else
    vLocal=position; vHalf=vec3(1.);
  #endif
  vec4 world=partModel()*vec4(P,1);
  vWorld=world.xyz;
  vNormal=normalize(mat3(partModel())*N);
  vec4 mv=uLocalView*world;
  vDepth=-mv.z;
  gl_Position=toClip(mv);
}
`,Bo=ht+Ut+Co+`
flat varying vec4 vTint,vFinish;
flat varying vec3 vHalf;
varying vec3 vWorld,vNormal,vLocal;
varying float vDepth;
varying vec2 vUv;
void main() {
  vec3 n=normalize(vNormal), v=normalize(uEye-vWorld);
  vec3 base=vTint.rgb;
  float heat=vTint.w, kind=vFinish.x, val=vFinish.y, phase=vFinish.z;
  float fres=sat(1.-abs(dot(n,v)));
  float edge=0.;
  vec3 col=vec3(0.);
  float wave=burstAt(.46+dot(vWorld,vec3(.048,-.07,.02)));
  if(kind<4.5) {
    float rough=val, m=.83, recess=1.;
    vec2 coord=vec2(vLocal.x+vLocal.z*.38,vLocal.y+vLocal.z*.83);
    vec2 grainUV=coord+vec2(.24*phase,.713*phase);
    vec4 grain=texture2D(uSurface,grainUV*vec2(1.78,1.46));
    float pit=grain.b-.49;
    if(kind<.5) {
      m=.075;
      base*=.97+.22*pit;
      rough+=.16*pit;
      n=polish(n,grain,.053);
    } else if(kind<1.5) {
      // Fine bead-blast on the anodized aluminum. A very dark metal
      // still reflects white light on its protective dielectric skin.
      rough+=pit*.14;
      base*=1.+.19*pit;
      n=polish(n,grain,.06);
      m=.73+.18*smoothstep(.04,.21,luma(base));
    } else if(kind<2.5) {
      vec2 q=vLocal.xy*max(1.,phase);
      vec2 fw=fwidth(q);
      float aa=min(1.,.59*length(fw));
      q.y*=1.154701;
      q.x+=.5*mod(floor(q.y),2.);
      q=(fract(q)-.5)*vec2(1.,.866025);
      vec2 ap=abs(q);
      float d=max(ap.x,dot(ap,vec2(.5,.866025)));
      float hole=1.-smoothstep(.36-aa*.51,.389+aa*.51,d);
      float lip=gauss((d-.392)/(.021+aa*.275));
      float visibleHex=1.-smoothstep(.28,.84,aa);
      recess=mix(.54,1.-.963*hole,visibleHex);
      base*=1.+.26*lip*visibleHex;
      n=normalize(n+vec3(q,0)*lip*.95*visibleHex);
      m=.87;
    } else if(kind<3.5) {
      // Directional brushed finish plus the larger cutter pass.
      vec4 cuts=texture2D(uSurface,grainUV*vec2(.67,1.1));
      float tooth=sin(754.*coord.y+.31*sin(12.*coord.x));
      float resolved=1.-smoothstep(.0024,.009,fwidth(coord.y));
      cuts.r+=tooth*resolved*.142;
      n=polish(n,cuts,.156);
      base*=.99+.22*(cuts.g-.5)+.102*pit;
      rough+=.255*(cuts.r-.5)+.143*(cuts.g-.5);
      m=.94;
    } else {
      n=polish(n,grain,.024);
      base*=.963+.22*pit;
      m=.63;
    }
    col=metal(base,n,v,vWorld,rough,m)*recess;
    if(uIndex<.5) {
      float front=1.-smoothstep(1.62,2.55,abs(vWorld.x));
      float falloff=gauss((vWorld.z-1.56)/.71);
      vec3 light=mix(vec3(.032,.373,.705),vec3(.802,.214,.061),smoothstep(-.64,.6,vWorld.x));
      col+=light*(base*1.08+.022)*front*falloff*gauss((abs(vWorld.x)-1.31)/.45);
      col*=.392+(.682+.215*gauss((vWorld.y-.41)*.68))*front;
      float bay=gauss(vWorld.y*4.434)*gauss((abs(vWorld.x)-.59)*1.621);
      col+=mix(vec3(.108,.396,.701),vec3(.51,.384,.313),smoothstep(.23,.56,vWorld.x))*
        (.015+base)*bay*falloff*(.62+.38*n.z)*recess;
      // Off-axis light reflected by the polished uprights and the door
      // handles. The hexagonal recesses themselves stay dark.
      float wall=smoothstep(3.86,4.44,abs(vWorld.x));
      float beam=gauss((vWorld.y+.59-vWorld.z*.28)*.76)+.64*gauss((vWorld.y-2.45)*1.3);
      float door=gauss((fract(vWorld.z/2.59)-.5)*8.45);
      vec3 tint=mix(vec3(.132,.317,.541),vec3(.269,.21,.156),step(.0,vWorld.x));
      float skirt=gauss((abs(vWorld.y)-3.201)*3.92);
      col+=wall*tint*(.237+.961*beam+.34*skirt)*recess*(.036+base*.94)*(.51+.67*door);
      col+=wall*vec3(.121,.318,.534)*(.042+.082*door)*skirt;
    }
    if(abs(uIndex-1.)<.5) {
      // Grazing fill from the spring frame reaches beneath the rising lid.
      float socket=gauss(vWorld.x*1.021)*gauss(vWorld.z*1.385)*gauss((vWorld.y-.125)*5.062);
      float bank=gauss((abs(vWorld.x)-1.312)*4.1)*gauss(vWorld.z*1.77);
      float strip=gauss((vWorld.z+.12+.31*vWorld.x)*3.52);
      vec3 card=mix(vec3(.285,.503,.728),vec3(.791,.533,.345),smoothstep(-.71,.721,vWorld.x));
      col+=card*(.015+base*.684)*(.231+.769*strip)*(.62*socket+.372*bank)*(.613+.387*n.y);
    }
    if(abs(uIndex-2.)<.5) {
      float rake=gauss((vWorld.z+.54*vWorld.x-.12)*.577);
      vec3 source=mix(vec3(.329,.477,.671),vec3(.66,.466,.281),smoothstep(-2.42,2.15,vWorld.x));
      col+=source*(base*.251+.012)*(.189+.811*rake)*(.645+.355*n.y);
    }
    if(abs(uIndex-3.)<.5) {
      float lower=gauss((vWorld.y-.613)*.93);
      float trench=gauss((abs(vWorld.x)-3.627)*1.33);
      float macroPlane=gauss(length(vWorld.xz+vec2(.223))*4.12);
      col*=.346+.46*smoothstep(-1.,4.5,vWorld.y)+.283*macroPlane;
      col+=base*trench*lower*vec3(.036,.281,.479);
      // Light travels sideways between the exposed routing planes. A
      // tungsten edge returns a colder reflection than the rail under it.
      float outer=smoothstep(4.,6.02,max(abs(vWorld.x),.82*abs(vWorld.z)));
      float runs=gauss((vWorld.z+3.68-.47*vWorld.x)*.367)+.58*gauss((vWorld.z-2.42)*.731);
      vec3 wallLight=mix(vec3(.117,.298,.517),vec3(.61,.245,.103),sat(.42-.14*vWorld.z));
      col+=wallLight*outer*(.037+base*.442)*(.36+.64*runs)*(.82-.35*n.y);
      col+=base*vec3(.312,.546,.742)*runs*(.021+.23*trench)*gauss((vWorld.y-2.91)*.83);
      col+=base*vec3(.628,.131,.03)*(.27+.313*lower)*gauss((abs(vWorld.x)-4.59)*.97)*
        (.254+.732*gauss(fract(vWorld.z*.34)*2.4));
      vec3 q=inCell(vWorld);
      if(max(abs(q.x),abs(q.z))<64.&&q.y>-7.5) {
        float power;
        vec3 bounce=logicLight(q.xz,.0,wave,power);
        float sky=smoothstep(-4.9,.49,q.y)*(.412+.588*sat(n.y));
        float roll=gauss((q.z+.624*q.x-25.)*.047);
        float basin=smoothstep(6.68,32.25,length(q.xz));
        col*=.862+.343*basin+.354*roll;
        col+=vec3(.451,.352,.241)*sky*(.008+base*.184)*(.343+.657*roll);
        float coefficient=kind>=4.?.244:kind>=3.?.043:.017;
        col+=bounce*sky*(coefficient+.154*base)*(.351+.649*basin);
        heat+=power*.196;
      }
    }
    if(abs(uIndex-4.)<.5) {
      float surround=max(smoothstep(4.751,5.17,abs(vWorld.x)),1.-smoothstep(-2.22,-1.54,vWorld.z));
      col*=1.-surround*.594;
      vec3 rake=mix(vec3(.084,.246,.482),vec3(.427,.252,.076),smoothstep(.701,4.86,vWorld.x));
      float levels=gauss((vWorld.y-.92)*1.13)+.633*gauss((vWorld.y+1.036)*1.487);
      col+=rake*(.031+base*1.157)*surround*levels*(.623+.377*n.z);
    }
    col+=vec3(.68,.29,.05)*base*wave;
    if(uMode==3||uMode==4){
      vec3 dist=abs(vHalf-abs(vLocal));
      vec3 width=max(fwidth(vLocal),vec3(.0001));
      vec3 l=1.-smoothstep(vec3(0.),width*1.15,dist);
      edge=max(max(l.x*l.y,l.x*l.z),l.y*l.z);
      float shade=sqrt(max(0.,luma(col)));
      col=vec3(.016,.095,.17)*(.1+shade)+vec3(.033,.26,.44)*(edge*.78+pow(fres,3.))*(.27+shade);
      if(uMode==4) col*=vec3(1.2,1.4,1.65);
    }
  } else if(kind<5.5){
    float blink=phase>=0.? .34+.66*smoothstep(-.72,.05,sin(phase*271.+uTime*(2.5+mod(phase,4.)))):1.;
    col=base*val*blink;
    col+=vec3(1.34,.52,.081)*wave;
    heat+=.21*blink;
  } else if(kind<8.5){
    // Spatially continuous signal paths, cladded fiber and turbulent coolant.
    float scrollPhase=(kind>7.5?.16:.39)*uTime+.14*uBiasTime;
    float x=vUv.x, scroll=x-scrollPhase;
    float flow=smoothstep(.88,.99,cos(6.283*(scroll+phase)));
    float trail=pow(fract(scroll+phase),7.);
    float pulse=burstAt(x);
    float s=(1.-fres);
    if(kind>7.5) {
      // Transmitted light through the fluid and two reflective interfaces.
      vec3 ray=refract(-v,n,.742);
      vec3 r=uBasis*reflect(-v,n);
      vec3 ref=environment(r,.09);
      float swirl=noise(vec2(scroll*19.+ray.z,sin(vUv.y*6.283+uTime)*2.+scroll*11.));
      float glint=gauss((fres-.49)/.103);
      float coil=gauss((abs(fract(scroll*4.+vUv.y*1.7+swirl*.43)-.5))/.042);
      if(kind>8.1){
        float fraction=smoothstep(.06,.94,x+.083*(swirl-.45));
        base=mix(vec3(.014,.238,.448),vec3(.021,.358,.399),smoothstep(.08,.49,fraction));
        base=mix(base,vec3(.74,.216,.065),smoothstep(.49,.91,fraction));
        heat=.15+.53*fraction;
        flow+=.43*smoothstep(.9,.999,cos(14.*scroll+18.*phase));
      }
      float travel=kind>8.1?0.:smoothstep(-.1,.1,vWorld.x);
      vec2 aq=vec2((x+mix(-.094,.083,travel)*uTime)*99.+.29*sin(14.*x+uTime*1.6),
                   vUv.y*12.+phase*12.+.116*sin(29.*x+uTime*1.831));
      vec2 cell=floor(aq);
      float drop=hash(cell*1.624+23.371);
      vec2 jitter=vec2(hash(cell+73.491),hash(cell.yx-101.72))-.5;
      float dist=length((fract(aq)-.5-jitter*.47)*vec2(1.31,1.));
      float size=.094+.039*sin(drop*145.173);
      float aa=clamp(length(fwidth(aq))*.4,.026,.54);
      float bubble=smoothstep(.746,.971,drop)*gauss((dist-size)/aa)*.051/aa;
      float fr=.033+.94*pow5(fres);
      vec3 fluid=base*(.124+swirl*swirl*.56+.193*coil+flow*.57)*val*(.29+.78*s);
      fluid+=mix(base,vec3(.94),.217)*(.41*glint+.128*flow);
      col=fluid*(1.-fr)+ref*(fr+.044)+vec3(.291,.473,.524)*bubble;
      col+=vec3(.75,.89,1.)*(gauss((r.x+.684)*26.)+.264*gauss((r.y-.646)*31.))*(.19+.63*fres);
      if(kind>7.8 && kind<7.96){
        // Opposing lays of the fine stainless braiding on a hose.
        vec2 vBraid=vec2(vUv.x*max(12.,phase),vUv.y*17.);
        vec2 helix=vec2(vBraid.x+vBraid.y,vBraid.x-vBraid.y);
        float close=1.-smoothstep(.28,.96,length(fwidth(helix)));
        vec2 rope=cos(6.2831853*helix);
        float over=smoothstep(-.24,.24,sin(vBraid.x*3.14159)*sin(vBraid.y*3.14159));
        float wire=mix(rope.x,rope.y,over);
        float groove=pow5(.5-.5*wire);
        vec3 chrome=metal(vec3(.318,.379,.427),n,v,vWorld,.29+.064*wire*close,.88);
        chrome*=.98-.43*groove*close;
        col=mix(col,chrome,.93-.095*close*groove);
      }
    } else {
      float pulseCore=pow(sat(flow),4.);
      vec3 casing=mix(vec3(.008,.014,.023),base,.021);
      float pilot=kind>6.5?.172:.018;
      col=casing*(1.-.56*fres)+environment(uBasis*reflect(-v,n),.455)*(.043+.279*pow5(fres));
      col+=base*val*(pilot+trail*.118+pulseCore*1.694);
      col+=vec3(.66,.85,.98)*pulseCore*val*.418;
      if(kind>6.19&&kind<6.45){
        // A high-speed reflected packet on ENIG metallization.
        float packet=gauss((fract(scroll*.74+phase)-.5)*44.);
        float tail=gauss((fract(scroll*.74+phase)-.47)*16.);
        vec3 lead=mix(vec3(.37,.161,.064),vec3(.759,.404,.114),fract(phase*53.71));
        col=metal(lead,n,v,vWorld,.293,.947)*.816;
        col+=(base+.34)*val*(packet*2.76+.268*tail);
      }
    }
    col+=vec3(2.14,.71,.06)*pulse;
    heat+=flow*.12 + .22*pulse;
    if(uMode==3) col=base*(.098+1.39*flow+trail*.44)+vec3(1.,.48,.06)*(flow+pulse)*.86;
  } else if (kind<9.5) {
    // Conductive buses on the open center cell clocked with PE[5,5].
    float power;
    vec3 current=logicLight(inCell(vWorld).xz,phase,wave,power);
    col=current*(.798+.927*base)+base*.182;
    heat=power*.326+.42;
  } else {
    col=base*val;
  }
  if(abs(uIndex-3.)<.5 && vWorld.y<.298) {
    vec2 tile=abs(vWorld.xz-vec2(-.223));
    float well=1.-smoothstep(.018,.026,max(tile.x,tile.y));
    col*=1.-.68*well;
  }
  if(uMode==2) {
    // Temperature and radiance are intentionally separate channels.
    float temp=heat+.05*noise(vWorld.xy*2.+vWorld.z)+.08*sqrt(max(0.,luma(col)));
    if(kind>7.5&&kind<8.51)temp+=.13*pow(fres,2.);
    col=vec3(max(.005,temp+.14*wave));
  }
  gl_FragColor=vec4(foggy(col,vDepth),1.);
}
`;function Zn(c,t){return new Y({uniforms:c.u,defines:t?{MACHINED:1}:{},vertexShader:Fo,fragmentShader:Bo})}const ji=(c,t=0,e=1)=>Math.max(t,Math.min(e,c));function os(c,t,e){const s=ji((e-c)/(t-c));return s*s*(3-2*s)}function Po(c,t,e){const s=Math.sin(c*3.1+2.081+e*Math.sin(c*24)*4);return ji(os(-.69,-.17,s)*os(.04,.7,t)+e*.56)}const Eo=12,Q=(c=0,t=0,e=0)=>new z(c,t,e),Yn=c=>new Wt(c),$s=Math.PI*2,C=[-1,1],Ro=Q(0,1,0);function xt(c=!1){return{blending:5,blendSrc:c?201:204,blendDst:201,blendSrcAlpha:200,blendDstAlpha:c?205:201}}function it(c){let t=c>>>0;return()=>(t=Math.imul(1664525,t)+1013904223>>>0,t/4294967296)}function Qs(c,t=[0,0,0],e=[0,0,0]){const s=new Or;return s.position.set(...t),s.rotation.set(...e),c.add(s),s}function H(c,t,e,s=[0,0,0],i=[0,0,0]){const n=new _i(t,e);return n.position.set(...s),n.rotation.set(...i),c.add(n),n}const as=new Map;function Io(c){const t=[];let e=c;for(;;){const{width:i,height:n}=e,{data:r}=e.getContext("2d").getImageData(0,0,i,n);if(t.push({width:i,height:n,data:new Uint8Array(r.buffer)}),i===1&&n===1)break;const o=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);o.width=Math.max(1,i>>1),o.height=Math.max(1,n>>1),o.getContext("2d",{willReadFrequently:!0}).drawImage(e,0,0,o.width,o.height),e=o}const s=new Bs(t[0].data,c.width,c.height);return s.mipmaps=t,s.magFilter=1006,s.minFilter=1008,s.needsUpdate=!0,s}function ls(c,t,e,s=!0,i=""){if(i&&as.has(i))return as.get(i);const n=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(c,t);n.width=c,n.height=t;const r=n.getContext("2d",{willReadFrequently:!0}),o=c*t<=512*512;(o||typeof document>"u")&&(r.translate(0,t),r.scale(1,-1)),e(r,c,t);const a=o?Io(n):new Ur(n);return a.colorSpace=s?Mt:"",a.anisotropy=8,i&&(a.name=i,as.set(i,a)),a}function Ji(c,t,e,s,i,n=[0,0,0],r=1){return H(c,new mt(s,i),new Si({map:t,color:new Wt().setScalar(r),transparent:!0,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,depthWrite:!1}),e,n)}function fe(c,t,e,s,i,n=[0,0,0],r="#e6f5ff",o=1){const a=ls(680,96,(l,u,h)=>{l.fillStyle=r,l.font='bold 74px "Liberation Sans",Arial,sans-serif',l.textAlign="center",l.textBaseline="middle",l.scale(u*.97/l.measureText(t).width,1),l.fillText(t,u*.5/l.getTransform().a,h*.55)});return Ji(c,a,e,s,i,n,o)}function No(){const c=[],t=[],e=[],s=[[.99,-.5],[1,.201],[.973,.377],[.914,.493],[.55,.5],[.46,.397],[.453,-.344]],i=48;for(let r=1;r<s.length;r++){const o=c.length/3;for(let a=0;a<i;a++){const l=a*$s/i,u=1+.202*Math.cos(6*l)+.043*Math.cos(12*l);for(let d=r-1;d<=r;d++){const[p,m]=s[d],g=d<4?p:p*u;c.push(Math.sin(l)*g,m,Math.cos(l)*g),t.push(a/i,m+.5)}const h=o+2*a,f=o+2*((a+1)%i);e.push(h,f,h+1,h+1,f,f+1)}}const n=new st;return n.setAttribute("position",new D(c,3)),n.setAttribute("uv",new D(t,2)),n.setIndex(e),n.computeVertexNormals(),n}const Oo={block:new be,mill:new Vi(1,1,1,1,.095),shaft:new Ne(1,1,1,12),round:new Ne(1,1,1,32),hex:new Ne(1,1,1,6),torx:No(),bead:new qe(1,8,6),ball:new qe(1,16,10)},Lo=new z,Ks=new pe,qo=new le,$n=new X,Do=new z,ti=new Wt,v={polymer:{kind:0,rough:.71},steel:{kind:1,rough:.26},vent:{kind:2,phase:18,rough:.43},brush:{kind:3,rough:.32},crystal:{kind:4,rough:.23}},x={black:1119257,iron:3159612,gun:5792105,nickel:11187388,silver:14212835,gold:15844723,brass:13081441,copper:15505513,bronze:11295549,teal:2293723,cyan:1495039,blue:1402623,azure:7727871,amber:16747557,red:16723992,lime:10223433,ice:12709375};class Nt{constructor(t,e=t.scene){this.rig=t,this.parent=e,this.entries=new Map,this.paths=[],this.halos=[],this.cast=!0}add(t,e,s,i,n=0,r={}){const o=t+((r.kind||0)>=5?"_signal":"");this.entries.has(o)||this.entries.set(o,{profile:t,matrix:[],tint:[],finish:[]});const a=this.entries.get(o);r.q?Ks.copy(r.q):r.rot?Ks.setFromEuler(qo.set(...r.rot)):Ks.identity(),$n.compose(Lo.set(...e),Ks,Do.set(...s)),a.matrix.push(...$n.elements),ti.set(i),a.tint.push(ti.r,ti.g,ti.b,r.heat??.24),a.finish.push(r.kind??1,r.strength??r.rough??.43,r.phase??-1,n)}box(t,e,s,i=0,n){this.add(i>0?"mill":"block",t,e,s,i,n)}light(t,e,s,i=1.6,n=-1,r){this.box(t,e,s,0,{kind:5,strength:i,phase:n,heat:.43,rot:r})}ball(t,e,s,i){this.add("ball",t,[e,e,e],s,0,i)}link(t,e,s,i,n={},r="shaft"){const o=Q(...e).sub(Q(...t)),a=o.length(),l=Q(...t).addScaledVector(o,.5);if(a<1e-6)return;const u=new pe().setFromUnitVectors(Ro,o.normalize());this.add(r,l.toArray(),[s,a,s],i,0,{...n,q:u})}pipe(t,e,s,i={}){const n=t instanceof Rt?t:new An(t.map(d=>Q(...d))),r=new Di(n,i.steps??32,e,i.rings??8,i.closed??!1),o=r.attributes.position.count,a=new Wt(s),l=new Float32Array(o*4),u=new Float32Array(o*4),h=[i.kind??6,i.strength??1,i.phase??0,0],f=[a.r,a.g,a.b,i.heat??.35];for(let d=0;d<o;d++)l.set(f,d*4),u.set(h,d*4);return r.setAttribute("aTint",new Et(l,4)),r.setAttribute("aFinish",new Et(u,4)),this.paths.push(r),n}halo(t,e,s,i=.5,n=0,r=-1){const o=Yn(s).multiplyScalar(i);this.halos.push(...t,e,o.r,o.g,o.b,n,r)}build(){const t=this.rig;for(const[e,s]of this.entries){const i=Oo[s.profile].clone(),n=s.tint.length/4;i.setAttribute("aTint",new kt(new Float32Array(s.tint),4)),i.setAttribute("aFinish",new kt(new Float32Array(s.finish),4));const r=new Ti(i,s.profile==="mill"?t.mill:t.solid,n);r.instanceMatrix.array.set(s.matrix),r.instanceMatrix.needsUpdate=!0,e.endsWith("_signal")?r.layers.enable(1):this.cast&&r.layers.enable(2),this.parent.add(r)}if(this.paths.length){const e=Mo(this.paths,!1),s=H(this.parent,e,t.solid);s.layers.enable(1),this.cast&&s.layers.enable(2)}return this.halos.length&&Vo(t,this.parent,this.halos),this.entries.clear(),this.paths.length=0,this.halos.length=0,this.parent}}function Vo(c,t,e){const s=new Kt().copy(new mt),i=new wo(new Float32Array(e),9);s.setAttribute("aPoint",new Ze(i,4,0)),s.setAttribute("aRadiance",new Ze(i,3,4)),s.setAttribute("aFlare",new Ze(i,2,7)),s.instanceCount=e.length/9;const n=H(t,s,new Y({uniforms:c.u,transparent:!0,depthWrite:!1,...xt(),vertexShader:rt+`
    attribute vec4 aPoint;
    attribute vec3 aRadiance;
    attribute vec2 aFlare;
    varying vec2 vUv; varying vec3 rad; varying float spike;
    void main() {
      vUv=uv*2.-1.; spike=aFlare.x;
      float phase=aFlare.y;
      float blink=phase>=0.? .34+.66*smoothstep(-.72,.05,sin(phase*271.+uTime*(2.5+mod(phase,4.)))):1.;
      vec4 pos=(uLocalView*partModel())*vec4(aPoint.xyz,1);
      rad=aRadiance*blink*exp(-uMist*pow(max(0.,-pos.z-uFocus+min(2.35,uFocus*.22)),2.));
      pos.xy+=position.xy*aPoint.w*vec2(1.+spike,1.);
      pos.z+=min(.11,aPoint.w*.12);
      gl_Position=toClip(pos);
    }`,fragmentShader:ht+`
    varying vec2 vUv; varying vec3 rad; varying float spike;
    void main() {
      vec2 xy=vUv*vec2(1.+spike,1.);
      float d=length(xy);
      float f=gauss(3.*d)*.19+gauss(7.*d)*.42+gauss(15.*d);
      f+=spike*gauss(vUv.y*70.)*gauss(vUv.x*2.7)*.33;
      gl_FragColor=vec4(rad*f*(uMode==2?.11:1.),1.);
    }`}));n.frustumCulled=!1,n.renderOrder=6,n.layers.enable(1)}class Ve{constructor(t,e){this.index=t,this.scene=new Lr,this.cfg=e,this.u=ue({uTime:0,uSamplePhase:0,uVoltage:.7,uBiasTime:0,uKick:0,uBurst:0,uAge:0,uGate:0,uMode:1,uIndex:t,uFocus:1,uMist:e.mist??.026,uFog:Yn(e.fog??595246),uSurface:zo(),uLightMap:new X,uShadow:null,uPenumbra:0,uSize:new P(1280,720),uEye:Q(),uBasis:new Tt,uUnit:1,uInverseFrame:new X,uLocalView:new X}),this.solid=Zn(this,!1),this.mill=Zn(this,!0),this.tick=[],this.labels=[]}synchronize(){const t=this.u,e=this.scene.matrixWorld,s=t.uInverseFrame.value.copy(e).invert();t.uEye.value.copy(this.cam.position).applyMatrix4(s);const i=t.uUnit.value=e.getMaxScaleOnAxis();t.uBasis.value.setFromMatrix4(e).multiplyScalar(1/i),t.uFocus.value=this.cam.position.length()/i;const n=t.uLocalView.value.multiplyMatrices(this.cam.matrixWorldInverse,e);n.multiplyScalar(1/i),n.elements[15]=1}update(t,e,s,i){const n=this.u,r=t.time-t.tokenTime-this.index*.127;n.uTime.value=t.time,n.uBiasTime.value=t.biasTime,n.uKick.value=t.priorKicks[this.index]+(t.tokenTime>=0?t.tokenStrength*os(0,1.64,r):0),n.uVoltage.value=t.voltage,n.uMode.value=t.mode,n.uAge.value=ji(r,-2,10),n.uBurst.value=t.tokenStrength*os(-.12,.1,r)*(1-os(1.15,1.84,r)),n.uGate.value=Po(t.time,t.voltage,n.uBurst.value),n.uSize.value.set(s,i);for(const o of this.tick)o(e,t,n)}}function We(c,t,e,s=42,i=.32){const n=it(s),r=[];for(let l=0;l<t;l++)r.push((n()-.5)*e*2,(n()-.5)*e*1.4,(n()-.6)*e*1.7);const o=new st;o.setAttribute("position",new D(r,3));const a=new Y({uniforms:{...c.u,...ue({alpha:i})},transparent:!0,depthWrite:!1,...xt(),vertexShader:rt+`
    varying vec3 col; uniform float alpha;
    void main(){
      float id=hash(position.xy);
      vec3 p=position + vec3(.24*sin(uTime*.45+id*112.),.28*cos(uTime*.51+id*731.),.07*sin(id+uTime));
      vec4 mv=(uLocalView*partModel())*vec4(p,1.);
      float weight=(.19+.81*pow(id,6.))*(.62+.38*sin(uTime*1.05+position.x*5.));
      col=mix(vec3(.16,.53,1.),vec3(.87,.95,1.),id)*alpha*weight*smoothstep(.23,3.,-mv.z);
      gl_Position=toClip(mv);
      float size=uSize.y*(.008+.052*id*id*id)/max(.01,-mv.z);
      if(uIndex==6.)size*=1.42;
      col*=min(1.,size*size);
      gl_PointSize=clamp(size,1.,19.);
    }`,fragmentShader:`
    varying vec3 col;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float f=exp2(-7.*dot(p,p));
      gl_FragColor=vec4(col*f,1.);
    }`});c.scene.add(new Sn(o,a))}var Wo=`// Flow under the optical flat. Physical fins below are visible through the
// fluid. A displaced sheet expresses the much smaller entrained bubbles.
varying vec2 q;
varying vec3 pos;
void main(){
  vec3 v=normalize(uEye-pos);
  vec2 edge=min(q,1.-q)*vec2(1.476,1.);
  float bevel=1.-smoothstep(.003,.019,min(edge.x,edge.y));
  vec3 n=normalize(vec3(sign(.5-q.x)*(1.-smoothstep(.0,.017,edge.x))*.41,1.,
    sign(q.y-.5)*(1.-smoothstep(.0,.017,edge.y))*.41));
  vec3 r=uBasis*reflect(-v,n);
  vec3 ray=refract(-v,n,1./1.483);
  vec2 p=q-ray.xz*vec2(.009,-.013);
  float t=uTime+uBiasTime*.16, manifold=smoothstep(.371,.438,abs(p.x-.5));
  float row=(p.y-.5)*52.;
  float channel=floor(row);
  float speed=.387+.189*hash(vec2(channel,15.31));
  float drift=p.x-speed*t;
  float eddy=noise(vec2(p.x*7.2-t*2.13,p.y*4.1));
  vec2 stream=vec2(p.x*24.-t*10.,p.y*48.);
  float curl=noise(stream*.45+vec2(.56,1.)*eddy*2.7);
  float filaments=noise(stream*vec2(.72,1.84)+curl*3.28);
  float wakes=pow(sat(filaments*1.24-.13),3.);
  float path=abs(fract(row)-.5);
  float line=1.-smoothstep(.156,.417,path);
  line=mix(.644,line,1.-smoothstep(.6,1.36,fwidth(row)));
  float glint=gauss(29.*(fract(drift+channel*.137)-.5));
  float dye=smoothstep(.172,.884,p.x+.16*(eddy-.5));
  vec3 fluid=mix(vec3(.009,.211,.431),vec3(.004,.133,.189),smoothstep(.04,.414,dye));
  fluid=mix(fluid,vec3(.305,.068,.023),smoothstep(.417,.944,dye));
  fluid*=.7+wakes+.362*curl+.511*glint+.546*manifold;
  vec2 cells=vec2(drift*6.1,row);
  float meniscus=length((fract(cells)-.5)*vec2(5.4,1.));
  float bubble=gauss(17.*(meniscus-.194))*smoothstep(.68,.89,hash(floor(cells)));
  float incident=burstAt(q.x);
  vec3 optical=environment(normalize(r+.018*pos),.067);
  float F=.036+.964*pow5(1.-sat(dot(v,n)));
  float strip=r.y+.35*r.x+.59;
  float window=r.x-.45*r.y+.481;
  vec3 reflection=optical*(F+.062)+vec3(.73,.898,1.)*(.206*stripPanel(window,.039,.017)+
     .41*stripPanel(window+.059,.005,.011)+.146*stripPanel(strip,.044,.036)+
     .226*stripPanel(strip+.05,.008,.01)+.21*gauss((strip-.156)*6.));
  // A bright polished meniscus on the beveled front and a darker ground rim.
  float polished=gauss(290.*(min(edge.x,edge.y)-.011));
  float alpha=.223+.175*line+.226*manifold+.27*bevel;
  vec3 color=fluid*(1.+bubble)+vec3(.611,.898,.998)*(wakes*.134+.71*bubble+.091*glint);
  color=mix(color,vec3(.93,.649,.216),incident*.54);
  color+=reflection+vec3(.603,.8,.91)*polished;
  if(uMode==2)color=vec3(.094+.784*dye+.089*wakes);
  if(uMode>=3)color=fluid*(.37+.47*incident)+vec3(.061,.232,.521)*(glint+line);
  gl_FragColor=vec4(color,alpha);
}
`,Uo=`uniform sampler2D maskTex;
uniform float flip;
varying vec2 tex;
varying vec3 p;
varying float depth;

// Three broad detector responses to the wavelength diffracted by a family
// of fine parallel conductors. Projected pitch follows the local grating.
vec3 dispersion(float lambda,float passband) {
  vec3 s=(lambda-vec3(628.,534.,453.))*vec3(.83,1.,1.)/passband;
  return exp2(-s*s)*vec3(1.07,.873,1.2);
}

void main(){
  vec2 q=tex;
  if(flip<0.)q.x=1.-q.x;
  vec2 plane=vec2(tex.x*2.006-1.003-flip*1.066,(.5-tex.y)*4.371);
  vec3 mask=texture2D(maskTex,q).rgb;
  vec3 v=normalize(uEye-p);
  vec2 pixel=1./vec2(1664.,3584.);
  vec2 slope=vec2(texture2D(maskTex,q+vec2(pixel.x,0.)).g,
                  texture2D(maskTex,q+vec2(0.,pixel.y)).g)-mask.g;
  vec3 n=normalize(vec3(-.037*flip*slope.x,1.,.047*slope.y));
  float mu=abs(dot(n,v));
  float ct=sqrt(1.-(1.-mu*mu)/2.1316);
  float metalDensity=smoothstep(.073,.718,mask.g);
  float direction=smoothstep(.154,.826,mask.b);
  float pattern=mask.r-.47;
  // Dielectric phase lag 4 pi n d cos(theta_t) / lambda. The smooth blue
  // oxide tint remains under the much brighter, narrow diffraction orders.
  float filmD=717.+203.*pattern+6.2*sin(plane.x*2.21+.41*plane.y);
  vec3 fringe=.5+.5*cos((12.56637*1.46*filmD*ct)/vec3(651.,528.,449.));
  vec3 edgeLight=environment(normalize(uBasis*reflect(-v,n)+.023*(uBasis*p)),.082);
  vec3 col=vec3(.002,.003,.006)+vec3(.013,.022,.063)*fringe;
  col+=edgeLight*vec3(.019,.023,.033)*(.39+metalDensity*.872);
  col+=vec3(.014,.006,.047)*(1.-mu)*2.4;

  vec2 proj=v.xz-vec2(.032,.572);
  float tilt=dot(proj,vec2(.705,.921))+.031*plane.y+.033*pattern;
  float tilt2=dot(proj,vec2(-.414,1.21))+.034*plane.x+.029*pattern;
  vec3 first=dispersion(501.+tilt*1240.+144.*pattern,38.);
  vec3 second=dispersion(465.-tilt2*1297.+206.*pattern,31.);
  vec3 powered=first*(.12+.88*direction)+second*(1.-.9*direction)*.83;
  float tangency=tilt*.879+proj.x*.116;
  float slit1=gauss(17.*(tangency+.016))+.56*gauss(29.*(tangency-.089));
  float slit2=gauss(20.*(tilt2+.004));
  vec3 response=vec3(.165,.652,.967)*gauss((tilt+.095)*21.)*direction;
  response+=vec3(.425,.135,.75)*gauss(tilt2*12.)*(1.-direction);
  vec3 diffracted=powered*(.197+slit1*.715+slit2*.397)+.342*response;
  // A thin oblique strip light catches the other grating direction,
  // notably on the shoulder of the far GPU.
  float angle=proj.x+.673*proj.y+.051*plane.y;
  float shoulder=gauss(12.5*(angle+.196));
  float sliver=gauss(76.*(angle+.151));
  vec3 order=dispersion(531.+893.*(angle+.159)+128.*pattern,38.);
  diffracted+=order*shoulder*(.814-.366*direction);
  diffracted+=vec3(.514,.823,1.)*sliver*(.312+.215*direction);
  col+=diffracted*(.034+.736*metalDensity*metalDensity);
  // Clock and power rail highlights. Resolve the last sub-micron teeth
  // analytically on approach instead of baking a bigger color map.
  vec2 grooves=plane*vec2(417.,381.);
  vec2 scale=1.-smoothstep(vec2(.114),vec2(.995),fwidth(grooves));
  vec2 ruled=scale*(.5+.5*cos(grooves*6.2831853));
  float tooth=mix(ruled.x,ruled.y,direction);
  float conductor=smoothstep(.606,.928,mask.g);
  float rim=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
  float mirror=gauss(129.*(proj.y-.282*proj.x-.048))+.23*gauss(31.*(proj.y-.282*proj.x-.048));
  col+=(vec3(.594,.768,1.)*.14+fringe*.107)*(conductor+.161*tooth);
  col+=vec3(.46,.804,1.)*(.083+.194*metalDensity)*mirror;
  col*=.378+1.393*metalDensity;
  col*=.886+.114*visibility(p,n);
  // Integrate the tiny oxide highlights when a pixel spans whole banks
  // of logic, as it does through the bottom of the receding cold plate.
  float distant=smoothstep(.008,.052,length(fwidth(q)));
  float skim=gauss((q.y-.492+.59*(tex.x-.5))*6.7);
  vec3 bankTint=mix(vec3(.097,.077,.264),vec3(.067,.178,.251),direction);
  col+=bankTint*distant*(.124+.496*metalDensity);
  col+=vec3(.244,.536,.797)*distant*skim*(.056+.367*metalDensity);
  col+=powered*distant*(.027+.341*metalDensity);
  col*=1.+.59*distant;
  float row=floor(q.y*83.);
  float moving=cos((q.x*1.34-uTime*.632+row*.19)*6.2831);
  float packet=smoothstep(.991,1.,moving)*smoothstep(.54,.68,mask.g);
  float wave=burstAt(q.x*.63+q.y*.37);
  col+=vec3(.23,.594,.792)*packet*.38+vec3(2.22,.94,.082)*wave*(.055+.628*conductor);
  col+=vec3(.196,.311,.423)*(1.-smoothstep(.0001,.0021,rim));
  float hotspot=gauss(length((q-.5)*vec2(2.6,2.1)));
  if(uMode==2)col=vec3(.588+.215*hotspot+.14*mask.g+.126*mask.r+.23*wave);
  if(uMode>=3)col=vec3(.035,.515,.96)*(.049+mask.g*mask.g*.744+packet*2.18)+vec3(1.,.42,.06)*wave;
  // The permanent cut follows the dimensions of the four solids beneath it.
  if(flip>0.){
    vec2 qp=abs(plane+vec2(1.047,-.042));
    float edge=max(qp.x-.133,qp.y-.167);
    if(edge<0.)discard;
    vec2 lines=abs(fract(plane*71.)-.5);
    float lane=min(lines.x,lines.y);
    float path=smoothstep(.84,.97,cos(edge*468.));
    float wiring=step(.22,hash(floor(plane*19.)))*lineAA(lane,.074);
    float sparse=1.-smoothstep(.043,.266,edge);
    float detail=1.-smoothstep(.002,.009,length(fwidth(plane)));
    float metal=(path*.423+wiring*.164)*detail;
    col=col*(1.-.74*sparse)+vec3(.225,.103,.047)*metal*sparse;
    col+=vec3(.028,.25,.493)*lineAA(edge-.011,.0008);
  }
  gl_FragColor=vec4(foggy(col,depth),1.);
}
`;const jt=[-Math.PI/2,0,0],Jt=(c,t,e,s,i=.09)=>{c.link([t,e-.45*i,s],[t,e+.056*i,s],i*1.26,2434856,v.steel,"round"),c.link([t,e-.14*i,s],[t,e+.121*i,s],i*1.13,x.black,v.polymer,"round"),c.add("torx",[t,e+.182*i,s],[i,.496*i,i],10986657,0,{...v.brush,rot:[0,Math.sin(41*t+37*s),0],phase:t+s})};function Ot(c,t,e,s,i,n=!1,r=8283476){const o=i*1.87,a=(r===x.iron?.43:.68)*i,l=(f,d,p)=>n?[p,d,f]:[f,d,p],u=(f,d)=>[t+(n?0:f*o),s+d,e+(n?f*o:0)],h=Math.sin(t*842+e*617)>.31;c.box(u(0,a*.54),l(o,a,i),r,.134*i,{...v.polymer,rough:.42});for(const f of C)c.box(u(f*.434,a*.56),l(i*.422,a*1.15,i*1.079),h?x.nickel:9212308,.105*i,v.steel),c.box(u(f*.466,-.003),l(i*.679,.29*i,i*1.21),h?x.brass:x.nickel);(r===x.brass||r===10052401)&&c.box(u(-.235,a*1.061),l(.13*i,.06*i,.92*i),15059625)}function Qn(c,t,e,s,i,n,r,o){const a=it(n),l=e<6?431:e>15?82:203,u=ls(Math.round(e*l),Math.round(s*l),(h,f,d)=>{h.fillStyle=r,h.fillRect(0,0,f,d),h.lineCap="round";for(let p=0;p<(e<6?133:237);p++){h.save(),h.translate(a()*f,a()*d),h.rotate(Math.floor(a()*4)*Math.PI/2);const m=3+Math.floor(a()*12),g=a()*125+18,y=4+a()*4.8,M=25+a()*221;for(let b=0;b<m;b++){const w=b*y,S=w*.405;h.beginPath(),h.moveTo(0,w),h.lineTo(M-S,w),h.lineTo(M+g-S,w+g),h.lineTo(M+g+110,w+g),h.strokeStyle=o,h.lineWidth=1.86,h.stroke();for(const[k,A]of[[0,w],[M+g+110,w+g]])h.fillStyle=a()>.91?"#e7ae51":"#8b7756",h.beginPath(),h.arc(k,A,y*.39,0,Math.PI*2),h.fill(),h.fillStyle="#0a141c",h.beginPath(),h.arc(k,A,y*.225,0,Math.PI*2),h.fill()}h.restore()}h.save(),h.translate(f*.5,d*.5),h.scale(f/e,d/s);for(const p of e<6?[]:C){for(let g=0;g<50;g++){const y=(g-24.5)*.247,M=p*(2.685+.044*(g%2));h.beginPath(),h.moveTo(y,M),h.lineTo(y*.885,M-.4*p),h.lineTo(y*.885,M-.81*p),h.lineTo(y*.676,M-1.216*p),h.strokeStyle=g%7===0?"#ce9653":"#465253",h.lineWidth=.015,h.stroke(),h.beginPath(),h.arc(y,M,.027,0,Math.PI*2),h.strokeStyle="#d1a265",h.stroke()}h.strokeStyle="#c8cdb9a0",h.lineWidth=.008,h.textAlign="center",h.textBaseline="middle";const m=(g,y,M,b)=>{h.font="bold "+b+"px monospace",h.fillStyle=r;const w=h.measureText(g).width+b*.47;h.fillRect(y-w*.5,M-b*.46,w,b*.92),h.fillStyle="#dedfd4bb",h.fillText(g,y,M)};for(let g=0;g<9;g++){const y=(g-4)*.597-.117;h.strokeRect(p*3.296-.39,y-.282,.78,.564),h.strokeRect(p*3.985-.256,y-.259,.512,.518),m("L"+(310+g+(p>0?0:100)),p*3.18,y-.29,.064),m("C"+(217+g+(p>0?0:100)),p*4.093,y+.28,.067)}for(let g=-7;g<=7;g++){const y=g*.798;h.strokeRect(y-.389,p*3.204-.33,.778,.66),!(Math.abs(g)<4||Math.abs(g)===6)&&m("R"+(1100+g+(p>0?0:306)),y,p*2.803,.085)}for(let g=-3;g<=3;g++){const y=.772*g;h.strokeRect(y-.374,p*2.501-.461,.748,.922),m("C"+(1600+g+(p>0?0:306)),y,p*1.952,.089)}}h.restore(),h.strokeStyle="#cba664",h.lineWidth=3,h.strokeRect(18,18,f-36,d-36),h.lineWidth=1,h.strokeRect(24,24,f-48,d-48)},!0,"solder-mask-"+n);return H(t,new mt(e,s),new Y({uniforms:{...c.u,...ue({solder:u})},vertexShader:rt+`
    varying vec2 vUv;
    varying vec3 p;
    varying float depth;
    void main(){
      vUv=uv;
      p=(partModel()*vec4(position,1.)).xyz;
      vec4 mv=uLocalView*vec4(p,1.);
      depth=-mv.z;
      gl_Position=toClip(mv);
    }`,fragmentShader:ht+Ut+`
    varying vec2 vUv;
    varying vec3 p;
    varying float depth;
    uniform sampler2D solder;
    void main(){
      vec3 base=texture2D(solder,vUv).rgb;
      vec3 v=normalize(uEye-p);
      vec4 cloth=texture2D(uSurface,p.xz*.68);
      vec3 n=normalize(vec3(.107*(cloth.a-.49),1.,.138*(cloth.g-.5)));
      float plating=smoothstep(.057,.36,base.r-base.b);
      vec3 col=metal(base*(.893+.207*cloth.a),n,v,p,mix(.65,.26,plating),.27+.67*plating);
      vec2 s=abs(p.xz)-vec2(1.8,1.38);
      float ao=smoothstep(.0,.53,length(max(s,vec2(.0))))*.67+.33;
      col*=mix(.28,.86,ao);
      if(uMode==2) col=vec3(.16+.23*base.r+.34*(1.-ao)+noise(p.xz*2.)*.075);
      if(uMode>=3) col=vec3(.04,.4,.87)*(.016+base.g*1.7);
      gl_FragColor=vec4(foggy(col,depth),1.);
    }`}),[0,i,0],jt)}function jo(){return ls(1664,3584,(c,t,e)=>{const s=it(90234),i=(u,h,f,d,p,m,g)=>{c.fillStyle=`rgb(${Math.round(p)},${Math.round(m)},${Math.round(g)})`,c.fillRect(u,h,f,d)},n=(u,h,f,d)=>i(u,h,f,d,90,13,128),r=(u,h,f,d,p=!1,m=5)=>{n(u,h,f,d);for(let g=1;g<(p?d:f)-2;g+=m){const y=s()>.8?2:1,M=105+s()*105;p?i(u,h+g,f,y,M,161+s()*78,225):i(u+g,h,y,d,M,147+s()*84,31)}},o=(u,h,f,d,p,m=!1)=>{i(u,h,f,d,p,236,142),i(u+1,h+1,f-2,d-2,p,33,m?235:23);const g=m?d:f;for(let y=3;y<g-3;y+=4){const M=154+s()*55;m?i(u+2,h+y,f-4,2,p,M,232):i(u+y,h+2,2,d-4,p,M,17)}for(let y=8;y<(m?f:d)-4;y+=16)m?i(u+y,h+1,2,d-2,p,64,152):i(u+1,h+y,f-2,2,p,52,117)};function a(u,h,f,d,p){i(u,h,f,d,p-12,58,99);for(let m=0;m<91;m++){const g=Math.floor(s()*(f-12)/3)*3,y=Math.floor(s()*(d-12)/3)*3,M=s()<.58,b=3+Math.round(s()*8);i(u+g+1,h+y+1,M?b:2,M?2:b,p+43*s(),115+131*s(),M?211:43)}}function l(u,h,f,d){i(u,h,122,152,f,96,58),n(u+2,h+2,118,148);for(let p=0;p<2;p++)for(let m=0;m<2;m++){const g=u+5+57*p,y=h+5+54*m;o(g,y,52,23,f+14*s(),p===m),a(g,y+26,35,23,f-18),r(g+37,y+26,14,23,m===0,4)}o(u+5,h+116,77,30,f+32,d),o(u+86,h+116,30,30,f-22,!d),i(u+4,h+111,112,2,f,235,128)}n(0,0,t,e);for(let u=0;u<8;u++){const h=174+u*404;for(let f=0;f<4;f++)o(15,h+99*f,112,62,133+f*7,!0),r(16,h+64+99*f,112,26,!0),o(1516,h+99*f,68,85,121+f*6,!1),a(1593,h+99*f,49,85,108);r(134,h,41,395,!1,4),r(1480,h,29,397,!1,4);for(let f=0;f<2;f++){const d=186+f*755;i(d,h,527,396,119,186,127),n(d+2,h+2,523,392);const p=(u%4<2?98:129)+f*7+s()*13;for(let m=0;m<4;m++)for(let g=0;g<2;g++)l(d+7+m*129,h+7+g*161,p+(m%2?17:-6),(m+u)%2===0);for(let m=0;m<3;m++)a(d+8+m*171,h+333,62,53,p),o(d+74+m*171,h+333,99,53,p+15,!0);r(d+7,h+322,513,8,!0,3)}r(718,h,21,397),r(922,h,16,397);for(let f=0;f<8;f++)o(744,h+49*f,74,45,161+s()*19,!1),o(847,h+49*f,70,45,144+s()*19,!1);r(821,h,22,392),r(11,h+396,1628,8,!0,4)}for(const u of[15,3421])for(let h=0;h<16;h++){const f=11+h*103;o(f,u,95,60,140+h%4*11,!1),o(f,u+63,44,71,112,!0),a(f+47,u+63,48,71,122),r(f,u+137,95,9,!0,3)}for(let u=0;u<215;u++){const h=Math.floor(s()*(t-13)),f=Math.floor(s()*(e-13)),d=u%7===0?1327:457;u%2?i(h,f,1,d,167,206,30):i(h,f,d,1,197,195,230)}for(const u of C){const h=u<0?2:t-7;i(h,4,4,e-8,132,223,12);for(let f=3;f<e;f+=12)i(h-1,f,6,5,198,237,112)}},!1,"reticleMask")}function Jo(c,t,e,s,i,n,r,o,a){const l=new Y({uniforms:{...c.u,...ue({maskTex:a,flip:o?-1:1})},polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-3,vertexShader:rt+`
      varying vec2 tex;
      varying vec3 p;
      varying float depth;
      void main(){
        tex=uv;
        p=(partModel()*vec4(position,1.)).xyz;
        vec4 mv=uLocalView*vec4(p,1.);
        depth=-mv.z;
        gl_Position=toClip(mv);
      }`,fragmentShader:ht+Ut+we+Uo}),u=H(t,new mt(n,r),l,[e,s,i],jt);return u.layers.enable(1),u}function Kn(c,t,e,s,i,n,r,o){if(t>0){c.box([t,e,0],[s,i,n],r,.011,o);return}for(const a of C){const l=s/2-.133-a*.019;c.box([t+a*(s-l)/2,e,0],[l,i,n],r,.002,o);const u=n/2-.167-a*.042;c.box([t+.019,e,a*(n-u)/2],[.267,i,u],r,.002,o)}}function Ho(c){const s=it(66512),i=it(73211);for(const n of C){for(let r=0;r<12;r++){const o=.353+r*.01,a=r%4?10705717:x.brass;c.box([-1.047+.133*n,o,.042],[.013,.0048,.335],a,.001,v.brush),c.box([-1.047,o,.042+.167*n],[.267,.0048,.011],a,.001,v.brush)}for(let r=0;r<3;r++){const o=.008*r;c.box([-1.047+n*(.136+o),.477,.042],[.005,.006,.338+o*2],r?x.brass:x.copper,.001,v.steel),c.box([-1.047,.477,.042+n*(.17+o)],[.277+o*2,.006,.005],r?x.brass:x.copper,.001,v.steel)}for(let r=-16;r<=16;r++){const o=r*.0078,a=r*.0097,l=r%5?11430209:x.brass;c.box([-1.047+n*.126,.41,.042+a],[.007,.129,.005],l,.0013,v.brush),c.box([-1.047+o,.41,.042+n*.16],[.005,.129,.007],l,.0013,v.brush);const u=.04+s()*.12;c.box([-1.047+n*(.156+u*.5),.479,.042+a],[u,.002,.0018],r%3?x.brass:5791367),c.box([-1.047+o,.479,.042+n*(.19+u*.5)],[.0018,.002,u],r%3?x.copper:x.brass);for(const h of[[-1.047+n*(.156+u),.48,.042+a],[-1.047+o,.48,.042+n*(.19+u)]])c.add("bead",h,[.0029,.0014,.0029],x.gold,0,v.steel);for(const h of[!1,!0]){const f=h?.16:.126,d=(w,S,k=0)=>h?[-1.047+o+k,S,.042+n*w]:[-1.047+n*w,S,.042+a+k],p=(w,S,k)=>h?[k,S,w]:[w,S,k],m=(w,S,k,A,_,E)=>c.box(d(f-w,S),p(k,A,_),E),g=(w,S,k,A)=>c.link(d(f-.005,w),d(f-.005,S),k,A,v.steel),y=.353+.01*(7+Math.floor(i()*5)),M=.353+.01*Math.floor(i()*7),b=i()>.66?11371869:12239558;if(Math.abs(r)%3===1||r%4===0){m(.004,y,.005,.0048,.0065,x.bronze),m(.004,M,.005,.0048,.0065,x.bronze),g(M,y,.00129,i()>.39?8801588:x.nickel);for(const w of[M,y])g(w-91e-5,w+91e-5,.00236,b);if(r%4===0){const w=y-.004,S=.006+.007*i();c.light(d(f-.00645,w-S*.5),p(93e-5,S,.00132),h?16751147:8644095,1.96,s()),m(.0046,.467,.0039,.009,.0048,5653819),m(.0058,.469,.0029,.001,.0048,b)}}else{m(.00364,y,.0013,.0038,.004,b);for(let w=0;w<3;w++)m(.00352,M+w*.003,.001,.0014,.0047,5716518)}}}}}function Go(c,t){const e=(c<0?"A":"B")+(t+1),s=83622+(c>0?191:0)+t*17;return ls(500,400,i=>{const n=it(s*967);i.fillStyle="#e0ddd4",i.font='bold 80px "Liberation Sans",sans-serif',i.fillText("HBM3e",19,102),i.font="bold 36px monospace",i.fillStyle="#a4a5a5",i.fillText("12-Hi  /  1024b",23,170),i.font="30px monospace",i.fillText("AK3–"+s,23,239);for(let r=0;r<42;r++)i.fillRect(26+r*6,291,1+Math.floor(n()*5),38);i.fillText("23-K5  "+e,22,370),i.fillStyle="#c4c3ba";for(let r=0;r<16;r++)for(let o=0;o<16;o++)(r===0||o===15||n()>.51)&&i.fillRect(336+r*9,238+o*9,9,9);i.fillStyle="#f5cc85",i.fillRect(438,39,28,28)},!0,"memoryMark-"+e)}function Xo(c,t,e,s,i,n,r,o){c.box([s,.253,i],[1.246,.106,1.141],3747885,.043,{...v.crystal,rough:.134,heat:.46}),c.box([s,.289,i],[1.202,.064,1.118],1513754,.03,{...v.steel,rough:.089,heat:.465}),c.box([s,.312,i],[1.171,.019,1.082],10051630,.007,v.brush);for(let l=0;l<12;l++){const u=.351+l*.052,h=[1909548,3752012,1909031,3028032][l%4];c.box([s,u,i],[1.134,.041,1.012],h,.006,{...v.steel,heat:.5+l*.017}),c.box([s,u-.024,i],[1.143,.008,1.018],l===6?x.gold:10579523,0,v.brush),c.box([s,u+.012,i],[1.136,.004,1.015],8291463,0,v.steel)}const a={...v.steel,rough:.207};for(const l of C)for(let u=-10;u<=10;u++){const h=u*.052,f=u*.0464;u%3!==1&&(c.link([s+h,.318,i+l*.513],[s+h,.956,i+l*.513],.0078,9987118,a),c.link([s+l*.575,.318,i+f],[s+l*.575,.956,i+f],.0079,9987118,a));for(const d of[.321,.634,.953])c.add("bead",[s+h,d,i+l*.531],[.016,.018,.016],x.gold,0,a),c.add("bead",[s+l*.589,d,i+f],[.016,.018,.016],x.gold,0,a)}c.box([s,.963,i],[1.167,.054,1.046],6183769,.018,v.brush),c.box([s,1.009,i],[1.169,.092,1.054],1909031,.024,v.steel),c.box([s,1.052,i],[1.113,.031,.994],5461852,.014,v.steel),c.box([s,1.07,i],[1.086,.028,.969],2106152,.013,{...v.polymer,rough:.389,heat:.581,phase:s+i}),Ji(t,e,[s,1.086,i],.926,.74,jt,.657);for(let l=-17;l<=17;l++){const u=l*.028,h=i+u,f=[[r*2.88,.254,h],[r*2.717,.242,h],[r*(2.628+u*.077),.229,h],[r*(2.358+u*.202),.224,h*.887],[r*2.094,.242,h*.887]];r>0&&f.reverse(),c.pipe(f,.0079,l%4?4773103:x.gold,{kind:6.24,strength:.39+o()*.61,steps:15,rings:6,phase:n*.173+Math.floor(l/6)*.211+l*.019+o()*.073,heat:.48}),c.add("bead",[r*2.717,.242,h],[.011,.01,.011],x.gold,0,a),c.add("bead",[r*2.119,.249,h*.887],[.011,.013,.011],x.gold,0,a)}c.halo([r*2.574,.289,i],.875,n%2?x.cyan:16744509,.119,.472)}function Zo(c,t){const e=new Nt(c,t);e.box([0,-.025,0],[9.44,.21,6.54],1121823,.098,{...v.polymer,heat:.39}),e.box([0,.109,0],[8.32,.084,5.226],11831895,.036,{...v.brush,heat:.52}),e.box([0,.168,0],[8.24,.092,5.12],1250587,.029,{...v.steel,heat:.55});const s=it(75613),i=jo();Ho(e);for(const r of C){const o=r*1.066;e.box([o,.258,0],[2.083,.11,4.49],15775326,.025,{...v.steel,heat:.69}),Kn(e,o,.378,2.054,.157,4.454,1645861,{...v.steel,heat:.76}),Kn(e,o,.454,2.028,.034,4.397,4739418,v.steel),Jo(c,t,o,.478,0,2.006,4.371,r>0,i);for(let a=0;a<4;a++){const l=(a-1.5)*1.213;Xo(e,t,Go(r,a),r*3.389,l,a,r,s)}for(let a=0;a<44;a++){const l=(a-21.5)*.141;Math.abs(l)<2.55&&(Ot(e,r*4.31,l,.102,.082,!1,a%4?x.brass:x.iron),Ot(e,r*4.535,l,.102,.068,!1,x.gun))}for(let a=-24;a<=24;a++){const l=a*.18;for(let u=0;u<2;u++)Ot(e,l,r*(2.865+.232*u),.105,.082,!0,u?x.iron:12555349);if(Math.abs(l)<2.35){e.box([l,.222,r*2.38],[.106,.026,.187],11634e3,.009,v.brush),e.box([l,.237,r*2.38],[.071,.014,.11],14527329,.005,v.steel);for(const u of C)e.box([l+u*.033,.224,r*2.276],[.008,.014,.105],x.copper)}}}for(let r=-55;r<56;r++){const o=r*.039;e.box([0,.347,o],[.143,.04,.021],x.brass,.005,v.steel),r%3===0&&e.light([0,.369,o],[.046,.009,.01],r%4?5101551:x.amber,1.54,r*.38+21)}const n=8094085;for(let r=-16;r<=16;r++)for(const o of C)Ot(e,r*.331,o*3.902,-.365,.132,!0,x.gun),Math.abs(r)<10&&Ot(e,o*5.372,r*.319,-.365,.136,!1,r%3?x.gun:x.iron);for(const r of C){e.box([r*4.834,-.062,0],[.245,.44,6.98],n,.034,v.brush),e.box([0,-.062,r*3.42],[9.68,.44,.231],x.nickel,.034,v.brush);for(const o of C)e.box([r*4.742,-.036,o*3.347],[.61,.51,.61],x.gun,.051,v.brush),Jt(e,r*4.741,.228,o*3.35,.2)}e.build()}function Yo(c,t=c.scene){const e=new Nt(c,t),s=1185818;e.box([0,-.508,0],[13.72,.256,9.78],x.iron,.094,v.brush);for(let r=0;r<6;r++)e.box([0,-.301+r*.055,0],[13.3,.055,9.41],r%2?s:8081196,.012,v.polymer);Qn(c,t,13.28,9.4,.008,372,"#0e1416","#374140");for(const r of C){e.box([r*6.819,-.105,0],[.215,.69,9.897],x.nickel,.043,v.brush),e.box([r*6.66,.158,0],[.33,.158,9.761],x.gun,.036,v.steel);for(let o=-4;o<=4;o++)Jt(e,r*6.676,.246,o*1.098,.086);for(const o of C){e.box([r*2.288,.117,o*1.54],[.712,.244,.556],x.gun,.053),e.link([r*2.315,.214,o*1.54],[r*2.315,.351,o*1.54],.156,x.nickel,v.steel,"hex"),e.link([r*2.315,.344,o*1.54],[r*2.315,.373,o*1.54],.126,x.brass,v.brush,"round"),e.link([r*2.315,.371,o*1.54],[r*2.315,.375,o*1.54],.092,x.black,{},"round"),e.box([r*2.284,.247,o*1.54],[.532,.051,.438],7896962,.023,v.brush);for(let a=0;a<3;a++){const l=.06+.044*a;e.box([r*2.301,l,o*1.54],[.735,.024,.547],2106924,.009)}Jt(e,r*2.068,.27,o*1.54,.046)}for(let o=0;o<2;o++){const a=r*(4.61+o*.29);e.box([a,.119,-.759],[.273,.195,6.9],x.iron,.026),e.box([a,.21,-.759],[.224,.18,6.739],o?13140044:14855273,.024,{...v.brush,phase:o+.3}),e.box([a,.301,-.759],[.135,.009,6.661],o?11494969:12748359,.004,v.brush);for(let l=-1;l<=1;l+=2)e.box([a+l*.092,.302,-.759],[.006,.003,6.67],x.gold);for(let l=0;l<6;l++)Jt(e,a,.311,l*1.19-3.764,.064);e.box([a,.113,3.013],[.22,.151,.77],x.gold,.026,v.steel);for(let l=-1;l<=1;l++)e.box([a+.049*l,.189,3.096],[.033,.009,.576],14070641,.003,v.brush)}for(const o of[-3.19,-.857,1.556]){const a=r*4.755;e.box([a,.17,o],[.608,.323,.174],x.black,.014,v.polymer);for(const l of C){const u=a+l*.145;e.box([u,.321,o],[.251,.059,.163],x.iron,.013,v.brush);for(const h of C)e.box([u,.356,o+h*.047],[.239,.015,.027],x.nickel,.006,v.steel);Jt(e,u,.359,o,.031),e.box([u+l*.137,.205,o],[.026,.272,.134],8291722,.007,v.steel)}}for(let o=0;o<3;o++){const a=r*(5.386+o*.396);e.box([a,.192,-.91],[.27,.377,5.82],x.black,.034,v.polymer);for(let l=0;l<2;l++)e.box([a+(l-.5)*.19,.395,-.91],[.064,.092,5.77],l?x.gun:x.iron);for(let l=0;l<57;l++)e.box([a,.377,l*.094-3.584],[.133,.033,.042],x.gold);for(const l of C)e.box([a,.369,l*2.86-.9],[.275,.191,.286],x.gun,.032),e.box([a,.475,l*2.86-.9],[.235,.05,.156],x.nickel,.015),e.box([a,.489,l*2.86-.9],[.093,.035,.094],x.iron,.009)}}const i=it(132),n=ls(196,1792,(r,o,a)=>{r.textAlign="center";const l=a/9;for(let u=0;u<9;u++){const h=l*(u+.5);r.fillStyle="#94999b",r.font='bold 64px "Liberation Sans",sans-serif',r.fillText("R22",o/2,h+1),r.fillStyle="#a3a8ae",r.font="bold 29px monospace",r.fillText("PF7"+(60+u),o/2,h+43),r.beginPath(),r.arc(32,h+53,8,0,$s),r.fill()}},!0,"choke-set");for(const r of C){Ji(t,n,[r*3.292,.531,-.117],.587,5.373,jt,.452).material.opacity=.729;for(let o=-4;o<=4;o++){const a=o*.597-.117,l=r*3.292;e.box([l,.086,a],[.73,.131,.546],x.iron,.021),e.box([l,.319,a],[.662,.412,.504],3948354,.068,{...v.polymer,heat:.62,phase:a});for(const f of C){e.box([l+f*.324,.128,a],[.077,.182,.327],8946042,.02,v.brush),e.box([l+f*.351,.044,a],[.066,.053,.417],13869667,.014,v.steel);for(let d=0;d<4;d++)e.box([l+f*.217,.099,a+(d-1.5)*.122],[.297,.082,.054],x.nickel,.008)}e.box([r*2.825,.108,a],[.167,.181,.397],1975079,.018,v.polymer);for(let f=-2;f<=2;f++)e.box([r*2.825,.047,a+f*.072],[.217,.076,.049],x.nickel,.011);e.light([r*2.841,.202,a-.103],[.026,.009,.048],o%4?9699172:x.cyan,1.68,i()*5);const u=r*3.985,h=(f,d,p,m,g)=>e.link([u,f,a],[u,f+d,a],p,m,g,"round");h(.037,.701,.218,x.gun,v.brush),h(.104,.548,.225,1516338,v.steel),h(.635,.051,.219,x.iron,v.steel),h(.665,.042,.213,8818840,v.steel),h(.698,.047,.208,x.nickel,v.brush),h(.735,.015,.179,7962758,v.steel),h(.742,.011,.165,10001826,v.brush);for(let f=0;f<3;f++){const d=$s*f/3;e.box([u+.077*Math.sin(d),.754,a+.077*Math.cos(d)],[.014,.004,.155],5067091,0,{...v.brush,rot:[0,d,0]})}e.box([u,.379,a+.223],[.068,.486,.007],11974317,.003,v.polymer);for(let f=0;f<3;f++)e.box([u,.263+.109*f,a+.227],[.04,.014,.005],x.gun)}for(let o=-22;o<=22;o++){const a=o*.266;for(let l=0;l<3;l++){const u=r*(l*.205+3.008);Ot(e,a,u,.02,i()>.25?.069:.096,l%2>0,i()>.6?x.gun:10052401)}if(!(Math.abs(a)>2.6))for(let l=0;l<4;l++)Ot(e,a+.08*(l%2),r*(2.173+l*.218),.02,.063*(1.23+i()*.41),!0,i()>.57?x.iron:x.brass)}for(let o=-13;o<=13;o++){const a=o*.212;Ot(e,r*2.689,a,.02,.065,!1,x.gun),Ot(e,r*4.344,a,.02,.063,!0,x.iron)}}e.box([0,-1.32,0],[16.45,.48,10.61],x.iron),e.box([0,.65,-7.43],[17.1,2.46,1.23],x.iron,0,v.vent);for(const r of C){const o=r<0?x.azure:16737069;e.box([r*7.16,-.527,0],[.881,.628,11.06],x.gun,.09,v.brush),e.box([r*7.205,-.217,0],[.371,.18,10.88],x.nickel,.052,v.steel),e.light([r*7.205,-.105,0],[.124,.046,10.84],o,2.1),e.box([r*7.21,-.355,5.589],[1.039,1.196,.367],x.gun,.079,v.steel),e.light([r*7.21,-.35,5.791],[.467,.139,.059],o,2.82),e.halo([r*7.21,-.35,5.882],3.2,o,.96,1.36),e.box([r*8.747,1.21,-.63],[.534,5.17,12.041],x.gun,.076,v.vent);for(let a=0;a<9;a++)e.box([r*8.394,1.56,a*1.317-5.584],[.211,5.02,.274],x.nickel,.052,v.steel),e.light([r*8.271,1.423,a*1.317-5.594],[.043,3.067,.092],o,1.41);e.light([r*4.42,3.677,-6.847],[7.858,.113,.26],o,1.98),e.halo([r*4.136,3.698,-6.637],4.316,o,1.21,1.46)}for(let r=-9;r<=9;r++){const o=.762*r;e.box([o,-.684,4.578],[.731,.371,.636],x.gun,.037,v.steel);for(let a=-1;a<=1;a++)e.box([o,-.697+a*.093,4.963],[.624,.041,.151],x.nickel,.02,v.brush);e.light([o,-.948,4.663],[.699,.032,.29],r%5===0?x.cyan:x.blue,1.228)}for(let r=-9;r<=9;r++){const o=r*1.13;e.box([o,.21,-6.66],[.984,2.879,.722],x.iron,.047,v.vent),e.box([o,1.866,-6.66],[.984,.427,.712],x.gun,.037),e.light([o,1.823,-6.292],[.451,.041,.04],r%3?x.cyan:x.amber,2.5);for(let a=0;a<11;a++)e.box([o,-.718+a*.216,-6.282],[.881,.037,.092],x.nickel);for(let a=0;a<6;a++)e.light([o-.261+.105*a,1.456,-6.276],[.068,.045,.032],a%2?x.lime:x.teal,1.6,a*.5)}for(const r of C)for(let o=0;o<9;o++)e.box([r*7.64,.012,4.35-o*1.16],[1.08,1.064,1.061],x.gun,.063),e.box([r*7.64,.56,4.35-o*1.16],[.96,.137,.926],x.black,.02),e.light([r*7.361,.638,4.35-o*1.16],[.062,.039,.416],x.cyan,1.16);for(let r=-7;r<=7;r++){const o=r*.836;e.box([o,.128,-4.029],[.75,.27,.782],x.black,.023),e.box([o,.272,-4.029],[.688,.058,.713],x.iron,.017);for(let a=0;a<10;a++)e.box([o-.284+a*.064,.116,-3.621],[.03,.061,.191],x.nickel)}for(const r of C){for(let o=0;o<5;o++){const a=r*(5.886-o*.832);e.box([a,.285,4.254],[.78,.539,1.18],$o,.041,v.brush),e.box([a,.278,4.866],[.717,.464,.071],x.black,.021),e.box([a,.289,4.909],[.572,.343,.044],x.iron,.014),e.box([a,.29,4.942],[.488,.242,.04],x.black),e.box([a,.565,4.29],[.682,.037,.928],x.gun,0,v.vent);for(let l=-3;l<=3;l++)e.box([a+l*.085,.597,4.317],[.048,.041,.725],x.nickel,.008),e.box([a+l*.062,.222,4.964],[.037,.018,.032],x.gold);e.light([a-.252,.47,4.91],[.078,.038,.019],o%2?x.amber:x.lime,2.1,o*.471),e.light([a+.252,.47,4.91],[.078,.038,.019],x.teal,2.1),e.halo([a+.252,.477,4.96],.48,x.teal,.33,.91)}e.box([r*.91,.169,4.196],[1.621,.327,.832],x.black,.025);for(let o=0;o<24;o++)e.box([r*(.217+o*.061),.338,4.192],[.025,.062,.646],x.gold)}e.build(),fe(t,"AXIOM   /   SXM  08",[4.48,.025,3.569],2.323,.194,jt),fe(t,"REV   3.1",[-3.49,.027,-3.574],1.15,.194,jt)}const $o=11848152;function Qo(c,t){const e=new Y({uniforms:c.u,transparent:!0,depthWrite:!1,vertexShader:rt+`
      varying vec2 q;
      varying vec3 pos;
      void main(){
        pos=(partModel()*vec4(position,1.)).xyz;
        q=uv;
        gl_Position=toClip(uLocalView*vec4(pos,1.));
      }`,fragmentShader:ht+Ut+Wo});H(t,new mt(3.812,2.562),e,[0,.414,0],jt)}function Ko(c){const t=Qs(c.scene);t.name="coldPlate";const e=new Nt(c,t);e.box([0,-.052,0],[4.714,.189,3.478],7748130,.069,{...v.brush,heat:.66}),e.box([0,.035,0],[4.672,.042,3.476],x.iron,.017,v.steel),e.box([0,.101,0],[4.648,.096,3.448],9925219,.041,{...v.brush,heat:.79}),e.box([0,.158,0],[3.979,.079,2.799],3676946,.036,{...v.steel,heat:.72});for(const i of C){e.box([0,.29,i*1.516],[4.56,.344,.431],11692869,.048,{...v.brush,heat:.45}),e.box([i*2.125,.283,0],[.431,.366,2.923],12616797,.054,{...v.brush,heat:i<0?.27:.52}),e.box([0,.312,i*1.725],[4.268,.018,.023],x.gold,.009,v.steel),e.box([0,.237,i*1.726],[4.268,.012,.023],6633770,.005),e.box([0,.135,i*1.729],[4.412,.052,.023],x.nickel,.009,v.brush),e.box([0,.458,i*1.629],[4.383,.017,.028],13932399,.006,v.brush),e.box([0,.46,i*1.421],[4.345,.014,.007],7950648,.004);for(const n of C)e.box([i*2.155+n*.133,.469,0],[.008,.012,2.414],n<0?7553070:15838842,.004,v.brush),e.box([n*.755,.464,i*1.517],[.218,.011,.087],10445633,.005,v.brush);e.box([0,.463,i*1.334],[3.996,.024,.113],x.black,.01,v.polymer),e.box([i*1.934,.466,0],[.111,.023,2.751],x.black,.01,v.polymer),e.box([0,.473,i*1.292],[3.824,.023,.016],x.brass),e.box([0,.477,i*1.317],[3.86,.069,.054],x.nickel,.024,v.steel),e.box([i*1.918,.477,0],[.058,.067,2.669],x.nickel,.02,v.steel);for(let n=-4;n<=4;n++)i<0&&Math.abs(n)===3||Jt(e,n*.504,.472,i*1.522,.071);for(let n=-2;n<=2;n++)Jt(e,i*2.145,.474,n*.456,.075);for(const n of C){e.box([i*2.166,.097,n*1.512],[.741,.136,.626],x.nickel,.058,v.brush),e.link([i*2.315,-.331,n*1.54],[i*2.315,.138,n*1.54],.071,x.gun),e.link([i*2.315,-.06,n*1.54],[i*2.315,.014,n*1.54],.127,x.gun,v.brush,"hex");const r=[];for(let o=0;o<=84;o++){const a=$s*o/12;r.push([i*2.315+.103*Math.cos(a),-.302+.247*o/84,n*1.54+.103*Math.sin(a)])}e.pipe(r,.0126,x.silver,{kind:1,strength:.19,steps:96,rings:6});for(const o of[-.326,-.049])e.link([i*2.315,o,n*1.54],[i*2.315,o+.021,n*1.54],.121,x.gun,v.steel,"round");e.box([i*2.399,.177,n*1.515],[.21,.041,.406],x.gun,.016),Jt(e,i*2.407,.204,n*1.508,.067)}for(let n=0;n<6;n++)e.box([i*1.725,.273,(n-2.5)*.438],[.171,.152,.037],10112294,.014,v.brush);e.pipe([[i*1.663,.299,-1.503],[i*1.748,.286,-.747],[i*1.774,.277,1.22]],.102,i<0?1537436:10894361,{kind:8,strength:.91,rings:18,heat:i<0?.18:.7}),e.box([i*1.861,.36,0],[.011,.041,2.48],x.gold,.005,v.steel)}for(let i=-25;i<=25;i++){const n=i*.04926923076923077,r=.023*Math.cos(i*.404);e.box([r,.286,n],[3.26,.175,.0168],i%3?12612941:13469792,.005,{...v.brush,phase:i,heat:.54}),e.box([r,.375,n-.003],[3.209,.008,.012],13011034,.003,{...v.brush,phase:i,heat:.51});for(const o of C){const a=.16+Math.sin(i*.647)*.068;e.box([o*(1.615-a*.5),.374,n],[a,.026,.025],x.copper,.007,v.steel)}if(i===25)break;e.pipe([[-1.715,.292,n+.0245],[-1.124,.326,n+.0245],[0,.331,n+.0245],[1.736,.302,n+.0245]],.0189,x.cyan,{kind:8.25,steps:16,rings:8,strength:.51,phase:i*.071,heat:.33})}for(const i of C){const n=i*1.377,r=-1.438;for(const[o,a,l,u]of[[.436,.278,.185,x.black],[.518,.286,.151,x.silver],[.668,.247,.058,x.gun],[.722,.239,.197,x.iron],[.766,.247,.043,x.nickel],[.842,.263,.078,i<0?1136286:10302741],[.913,.25,.07,x.nickel],[.98,.223,.197,x.gun],[1.127,.231,.062,x.nickel]])e.link([n,o,r],[n,o+l,r],a,u,{...v.brush,heat:i<0?.149:.427+o*.18},o===.518?"hex":"round");for(let o=0;o<4;o++){const a=.986+o*.036;e.link([n,a,r],[n,a+.016,r],.227,x.nickel,v.steel,"round")}e.halo([n,.875,r+.217],.82,i<0?x.blue:x.red,.21,.14)}e.build(),Qo(c,t),fe(t,"AX    24 — 108     /     Cu   99.9",[0,.227,1.738],1.768,.086,[0,0,0],"#53291b",.78);for(const i of C)fe(t,i<0?"IN   01":"OUT   01",[i*.759,.477,1.516],.218,.082,jt,"#573320"),fe(t,i<0?"KX • 9":"REV. C",[i*1.248,.475,1.514],.212,.072,jt,"#603626");const s=new Nt(c,t);for(const i of C){const n=[[i*1.377,1.146,-1.438],[i*1.47,1.658,-1.529],[i*2.06,1.956,-1.782],[i*3.575,1.712,-2.17],[i*4.726,.998,-3.182],[i*5.188,.87,-5.733],[i*5.182,.729,-9.462]],r=s.pipe(n,.191,i<0?1212891:13776657,{kind:7.91,phase:158,strength:.726,steps:96,rings:24,heat:i<0?.139:.72});for(let o=0;o<4;o++){const a=.046+o*.149;for(const[l,u,h,f]of[[0,.008,.217,x.iron],[.008,.005,.22,x.nickel],[.013,.008,.211,o%2?x.black:i<0?1400720:9190689],[.021,.004,.22,x.nickel]])s.link(r.getPointAt(a+l).toArray(),r.getPointAt(a+l+u).toArray(),h,f,{...v.steel,heat:i<0?.139:.421},"round")}}s.build()}function tr(c,t,e,s){const i=e?6:7,n=e?.39:.522,r=e?.957:1.28,o=(u,h,f=.088)=>e?[h,f,t*u]:[t*u,f,h],a=(u,h,f)=>e?[f,h,u]:[u,h,f],l=(u,h,f)=>{const d=Math.hypot(h[0]-u[0],h[2]-u[2]);if(d<1e-4)return;const p=Math.atan2(u[2]-h[2],h[0]-u[0]);c.box([(u[0]+h[0])*.5,.088,(u[2]+h[2])*.5],[d+.0015,.005,.0037],f,0,{...v.steel,rot:[0,p,0]})};for(let u=-i;u<=i;u++)for(let h=-1;h<=1;h++){const f=u*3+h,d=u*.054+h*.017,p=u*(e?.089:.077)+h*(e?.021:.018),m=(e?.576:.79)+(i*3+1-Math.abs(f))*.0097,g=Math.abs(p-d),y=f%3===0?x.brass:f%4?10383170:12682055;for(const b of C){const w=d+b*.0038,S=p+b*.0038,k=[o(n,w),o(m,w),o(m+g,S),o(r,S)];for(let A=1;A<4;A++)l(k[A-1],k[A],y)}const M=o(r,p,.091);if(c.box(M,a(.025,.011,.014),x.brass),c.box(o(r+.017,p,.095),a(.017,.013,.012),x.nickel),f%4===0){const b=d+.0038,w=p+.0038,S=new In,k=[o(n,b,.092),o(m,b,.092),o(m+g,w,.092),o(r,w,.092)];for(let A=1;A<k.length;A++){const _=new z(...k[A-1]),E=new z(...k[A]);_.equals(E)||S.add(new Bn(_,E))}c.pipe(S,.00258,f%3?x.cyan:x.amber,{kind:6.3,strength:1.956,phase:s(),steps:32,rings:5})}}}function ta(c){const t=new Nt(c),e=it(71662);t.box([0,.039,0],[4.19,.063,3.242],1580066,.028,v.steel),t.box([0,.071,0],[3.98,.017,3.129],858396,.007,v.polymer),Qn(c,c.scene,3.91,3.09,.081,327,"#111e21","#334041"),t.box([0,.083,0],[1.21,.046,.921],x.iron,.018,v.vent);for(const s of C){t.box([s*1.956,.129,0],[.103,.116,3.12],x.nickel,.021,v.brush),t.box([0,.129,s*1.524],[3.867,.116,.092],x.nickel,.018,v.brush),t.box([s*.688,.103,0],[.072,.064,.989],x.iron,.008,v.brush),t.box([0,.103,s*.54],[1.438,.064,.069],6838605,.009,v.brush),t.box([s*.675,.132,0],[.024,.016,.987],11639419,.005,v.brush),t.box([0,.132,s*.529],[1.36,.012,.016],11968904,.005,v.brush),t.box([s*.629,.103,0],[.003,.017,.941],x.gold,0,v.steel),t.box([0,.121,s*.478],[1.304,.011,.009],x.brass,0,v.brush);for(let i=-11;i<=11;i++){const n=i*.038;t.box([s*.702,.133,n],[.011,.011,.024],x.black),t.box([s*.7,.14,n],[.01,.002,.011],x.brass),t.box([n*1.295,.134,s*.553],[.034,.007,.01],x.black)}for(const i of C){Jt(t,s*1.793,.12,i*1.368,.078),Jt(t,s*.671,.145,i*.532,.035),t.box([s*1.025,.11,i*.982],[.511,.056,.451],x.iron,.014,v.steel),fe(c.scene,(s>0?"C":"B")+(i>0?"17":"04")+"   ·   VDD",[s*.999,.086,i>0?1.284:-1.372],.421,.049,jt,"#85aeaf",.64);for(let n=0;n<12;n++){const r=s*(.704-n*.0108),o=i*(.631+n*.031),a=1.36+n%3*.022,l=[[r,.085,i*.446],[r,.085,o-i*.133],[r+s*.133,.085,o],[s*a,.085,o]];for(let u=0;u<l.length-1;u++)t.link(l[u],l[u+1],.0031,n%4?6710098:11897175,v.brush,"hex");t.link([s*a,.08,o],[s*a,.09,o],.0096,x.brass),t.link([s*a,.09,o],[s*a,.092,o],.0044,x.iron)}for(let n=0;n<12;n++){const r=n*.034;t.box([s*(.825+r),.15,i*.982],[.019,.041,.416],x.nickel,.005,v.brush),t.box([s*(.825+r),.118,i*.708],[.014,.02,.073],x.brass),t.box([s*(.825+r),.103,i*.749],[.014,.031,.023],x.brass),t.box([s*(.825+r),.092,i*.764],[.014,.01,.033],x.nickel)}}tr(t,s,!1,e),tr(t,s,!0,e);for(let i=-13;i<=13;i++)for(let n=0;n<3;n++){const r=e()>.61?x.gun:9855026;Ot(t,s*(1.509+n*.132),i*.088,.084,.042,!1,r),Math.abs(i)<7&&Ot(t,i*.089,s*(1.012+n*.136),.084,.044,!0,r)}for(let i=-7;i<=7;i++)t.box([s*1.352,.102,i*.077],[.135,.026,.051],x.iron,.006),t.light([s*1.342,.119,i*.077],[.034,.004,.009],i%5?7395310:x.amber,1.31,e())}t.build()}function ea(){const c=new Ve(1,{fog:859187,mist:.022});return Yo(c),ta(c),Ko(c),We(c,587,9,663,.135),c.labels=[[[1.49,1.85,-.817],"Copper plate","Microchannel cooling"],[[-3.895,.721,.491],"Power stage","Voltage regulation"]],c}function sa(){const c=new Ve(2,{fog:529193,mist:.014});return Zo(c,c.scene),c.labels=[[[3.4,1.08,-.61],"HBM3e","12 DRAM layers"],[[-1.5,.48,-.9],"GPU die","Silicon interposer"]],c}var ia=`uniform sampler2D values;
uniform float clock;
varying vec3 p;
varying vec2 coord;
varying float dist;

float inset(vec2 q,vec2 size,float px) {
  vec2 d=abs(q)-size;
  return 1.-smoothstep(-px,px,max(d.x,d.y));
}
float grate(float p,float w){
  float footprint=fwidth(p);
  float s=1.-smoothstep(w-.42*footprint,w+.42*footprint+.001,abs(fract(p)-.5));
  return mix(s,w*2.,smoothstep(.38,1.14,footprint));
}

void main(){
  vec2 id=floor(p.xz/.446+6.);
  vec4 result=texture2D(values,(id+.5)/12.);
  float value=abs(result.r-.5)*2.;
  float t=mod(clock-id.x-id.y,18.);
  vec3 events=peWaves(t);
  float inputPulse=events.x;
  float accumulate=events.y;
  float carry=events.z;
  float burst=burstAt((id.x+id.y)/22.);
  float power=inputPulse+accumulate*.66+burst*.41;

  // Crossed row and column buses each feed two 4x4 multipliers.
  vec2 c=coord-.5,q=abs(c);
  float px=max(.0006,.56*length(fwidth(c)));
  float edge=max(q.x,q.y);
  float frame=lineAA(edge-.466,.008);
  vec2 base=q-.19;
  float block=inset(base,vec2(.168),px);
  float core=inset(base,vec2(.148),px);
  float vias=grate(min(q.x,q.y)*33.,.257)*lineAA(edge-.428,.018);
  float underlay=grate(c.x*81.,.139)*grate(c.y*86.,.192);
  float leads=grate(c.x*21.,.128)*lineAA(q.y-.392,.023)+
              grate(c.y*21.,.128)*lineAA(q.x-.392,.023);
  vec2 tile=(base+.15)*13.3333;
  vec2 cut=abs(fract(tile)-.5);
  float fill=inset(cut,vec2(.421),min(.75,px*11.))*core;
  float microSlots=grate(tile.x*5.,.201)*grate(tile.y*11.,.237);
  // Twice-paired local rails separate the banks of the four multipliers.
  // Each bank resolves into a second set of etched read and write lines.
  float polished=inset(cut,vec2(.379),min(.66,px*12.))*core;
  float channel=grate(tile.x*3.,.389)*grate(tile.y*3.,.383);
  float contacts=grate(tile.x*6.,.218)*lineAA(cut.y-.385,.024);
  float filament=grate(base.x*47.+base.y*6.,.128);
  float unit=hash(floor(tile)+id*4.+sign(c)*16.);
  float localClock=mod(t-.047*(tile.x+tile.y),1.);
  float working=gauss((localClock-.52)*6.);
  vec2 lanes=vec2(lineAA(c.x,.007),lineAA(c.y,.007));
  float rails=lanes.x+lanes.y+lineAA(edge-.372,.004);
  vec3 n=vec3(0,1,0),v=normalize(uEye-p);
  vec3 reflected=environment(uBasis*reflect(-v,n),.151);
  vec3 baseColor=vec3(.004,.008,.011)+reflected*.019;
  vec3 gold=vec3(.651,.302,.112)*(.118+.47*reflected);
  vec3 color=baseColor*(.55+.449*underlay+.452*block);
  color+=gold*(frame*.84+leads*.8+vias+(block-core)*.449);
  color+=vec3(.235,.296,.355)*(.12+.08*reflected)*rails;
  vec3 hot=mix(vec3(.019,.257,.622),vec3(.033,.831,1.173),result.r);
  vec3 molten=vec3(1.284,.418,.044);
  float tick=power*.912+.062*result.g*working;
  float state=(.099+value*.37)*(.23+result.g*.78+result.b*.37);
  color+=hot*(.038*core+fill*(.266+.423*unit+.283*filament))*state;
  color+=hot*(.45*rails+.21*frame+(.129+1.218*fill)*(.408+unit))*tick;
  color+=molten*(.384*(leads+vias)+.197*rails+fill*(.477+.687*unit))*(carry*1.46+burst*1.08);
  color+=(hot*tick+molten*carry)*gauss((edge-.446)*43.)*.22;
  color+=fill*(vec3(.032,.076,.097)+.23*color)*(microSlots-.13);
  color+=gold*(.364*max(0.,fill-polished)+.652*contacts*core);
  color*=1.+polished*.359*(channel-.63);
  color+=polished*working*hot*.213*channel*result.g;
  vec2 rc=coord-vec2(.127,.727);
  vec2 bc=coord-vec2(.797,.194);
  float footprint=max(.013,px);
  vec2 spike=(c+.134*vec2(cos(id.y),sin(id.x)))/footprint;
  float flash=gauss(3.7*(t-2.123))+gauss(3.7*(t-10.89))+burst;
  float seed=hash(id+16.);
  float glow=gauss(length(spike)*.477)+gauss(spike.y)*gauss(spike.x*.288)*.507;
  color+=mix(vec3(.44,.915,1.),vec3(.995,.707,.216),carry)*glow*flash*(2.39+seed*6.);
  color+=hot*gauss(length(rc)*27.)*(tick+.38);
  color+=molten*gauss(length(bc)*25.)*(carry+.183);
  vec2 f=vec2(coord.x,1.-coord.y);
  vec2 travel=abs(f-fract(clock));
  vec2 dots=exp2(-135.*travel*travel);
  color+=(vec3(.03,.82,1.)*dots.x*lanes.y+vec3(1.,.378,.02)*dots.y*lanes.x)*
    (result.g*.91+burst);
  if(uMode==2)color=vec3(.363+result.g*.126+value*.291+frame*.155+power*.25+fill*.113+carry*.077);
  if(uMode==3){
    // A moves across rows. B moves down columns with the MAC clock.
    vec2 arrow=f-vec2(fract(clock))+abs(f.yx-.5)*.72;
    vec2 head=vec2(lineAA(arrow.x,.028),lineAA(arrow.y,.028))*
      (1.-smoothstep(.111,.22,abs(f.yx-.5)));
    color=color*.826+(vec3(.06,.64,.94)*head.x+vec3(1.,.31,.021)*head.y)*result.g;
  }
  if(uMode==4)color=color*.42+vec3(.031,.162,.292)*(frame+rails);
  gl_FragColor=vec4(foggy(color,dist),1.);
}
`;const Hi=.446,de=[11891280,9589302,12153681,14919289,13667431,11566169],na=923427;function ra(c,t,e,s,i,n,r){const o=(d,p,m)=>[e+t*d,p,i+m],a=Math.floor(r()*3),l=de[Math.floor(r()*de.length)],u=r()>.65?x.brass:x.nickel;c.box(o(0,s*.5,0),[.627,s,.913],2369845,.033,v.steel);const h=r()>.48?[-.316,0,.316]:[-.231,.231],f=r()*13.54;for(const d of h)c.link(o(-.345,.02,d),o(-.345,s+.092,d),.046,r()>.42?x.gun:l,v.brush);for(let d=.24,p=0;d<s;d+=.372,p++){const m=d>3?l:7948078;c.box(o(0,d,0),[.739,.073,.993],m),c.box(o(-.291,d+.051,0),[.195,.033,.964],5062198);for(const g of h)c.box(o(-.337,d+.021,g),[.155,.097,.168],p%3?l:9921860),c.box(o(-.416,d+.021,g),[.022,.056,.093],u);if(n()>.65){const g=h.length===3?.151:0;c.box(o(-.381,d+.013,g),[.034,.089,.14],x.iron),c.light(o(-.401,d+.013,g),[.018,.028,.091],p%3?x.amber:8377851,1.66,f+p*.68)}}if(c.box(o(0,s+.035,0),[.811,.105,.974],l,.013,v.brush),c.box(o(0,s+.103,0),[.709,.068,.875],2500919,.013,v.steel),a===0)for(const d of[-.17,.17]){c.box(o(d,s+.159,0),[.304,.061,.814],6309684);for(const p of[-.233,0,.233])c.link(o(d,s+.169,p),o(d,s+.259,p),.101,x.gun,v.steel),c.link(o(d,s+.237,p),o(d,s+.268,p),.068,u,v.brush)}else if(a===1){for(let d=-3;d<=3;d++){const p=d*.093;c.box(o(p,s+.163,0),[.066,.147,.871],d%3?l:x.gun,.012,v.steel),c.box(o(p,s+.238,0),[.026,.011,.694],d%2?x.brass:x.bronze)}c.light(o(0,s+.242,0),[.017,.018,.441],x.amber,1.4,f)}else for(const d of C){c.box(o(0,s+.181,d*.216),[.671,.126,.329],l,.022,v.brush),c.box(o(0,s+.246,d*.216),[.604,.031,.223],4470320);for(const p of[-.21,.21])c.link(o(p,s+.249,d*.216),o(p,s+.291,d*.216),.068,u,v.steel);c.light(o(0,s+.266,d*.216),[.201,.014,.031],16759914,1.16,f)}}function oa(c){const t=new Nt(c),e=Eo,s=new Uint8Array(e*e*4),i=new Bs(s,e,e),n={...c.u,...ue({values:i,clock:0})},r=new Y({uniforms:n,vertexShader:rt+`
      varying vec3 p;
      varying vec2 coord;
      varying float dist;
      void main(){
        p=(partModel()*instanceMatrix*vec4(position,1.)).xyz;
        coord=uv;
        vec4 mv=uLocalView*vec4(p,1.);
        dist=-mv.z;
        gl_Position=toClip(mv);
      }`,fragmentShader:ht+we+Ut+Xn+ia}),o=new Ti(new mt(.368,.368),r,e*e-1);let a=0;const l=new X;for(let u=0;u<e;u++)for(let h=0;h<e;h++){if(u===5&&h===5)continue;const f=(h-5.5)*Hi,d=(u-5.5)*Hi;t.box([f,.119,d],[.417,.231,.417],2698808,.019,{...v.steel,heat:.44}),t.box([f,.229,d],[.407,.071,.407],11167558,.012,{...v.brush,heat:.59}),t.box([f,.249,d],[.383,.056,.383],1186078,.008);for(const p of C){t.box([f+p*.204,.166,d],[.057,.059,.158],x.copper),t.box([f,.158,d+p*.204],[.158,.069,.057],x.gold),t.box([f+p*.195,.276,d],[.014,.034,.392],10447683,.003,v.brush),t.box([f,.276,d+p*.195],[.374,.034,.014],7753792,.003,v.steel);const m=Math.max(Math.abs(u-5),Math.abs(h-5))<2;for(let g=-2;g<=2;g++){const y=g*.062,M=g?12223054:9607843;if(t.box([f+p*.213,.251,d+y],[.024,.023,.034],M,m?.002:0,v.brush),t.box([f+y,.251,d+p*.213],[.034,.023,.024],M,m?.002:0,v.brush),m)for(const b of C)t.box([f+p*.215,.263,d+y+b*.008],[.016,.004,.004],x.brass),t.box([f+y+b*.008,.263,d+p*.215],[.004,.004,.016],x.brass)}}o.setMatrixAt(a++,l.makeRotationX(-Math.PI*.5).setPosition(f,.278,d))}o.name="array",o.layers.enable(1),c.scene.add(o),t.box([0,-.166,0],[5.761,.302,5.754],4335389,.125,v.brush);for(const u of C){for(let h=0;h<12;h++){const f=(h-5.5)*Hi;t.box([f,.136,u*2.779],[.334,.182,.167],x.bronze,.017),t.box([u*2.779,.146,f],[.165,.181,.325],x.bronze,.017),t.box([u*2.779,.242,f],[.125,.041,.245],4210758,.011),t.box([f,.239,u*2.779],[.244,.044,.125],4210758,.011);for(let d=-1;d<=1;d++)t.light([f+d*.068,.268,u*2.77],[.038,.016,.046],x.amber,1.79,h*.52+.098*d),t.light([u*2.77,.268,f+d*.068],[.046,.014,.038],x.cyan,1.91,h*.52+.097*d);for(let d=-3;d<=3;d++){const p=f+d*.0415,m=f*.33,g=d%2===0,y=g?.0108:.0081,M={kind:6.24,strength:g?1.291:.45,phase:h/12+d*.041,rings:6,steps:20},b=[[p,.119,u*2.755],[p,.104,u*3.151],[p+m,.103,u*3.886],[p+m,.109,u*5.677]],w=[[u*2.754,.119,p],[u*3.162,.103,p],[u*3.641,.103,p+m],[u*5.51,.121,p+m]];u<0&&(b.reverse(),w.reverse()),t.pipe(b,y,g?x.amber:x.copper,M),t.pipe(w,y,g?x.cyan:x.blue,M),t.box([p,.043,u*3.168],[.024,.111,.058],x.brass),t.box([u*3.168,.043,p],[.058,.111,.024],x.copper);for(const S of C)t.box([p,.112,u*(3.17+S*.054)],[.018,.067,.031],S>0?x.nickel:x.bronze),t.box([u*(3.17+S*.054),.112,p],[.031,.067,.018],S>0?x.nickel:x.bronze)}for(let d=-2;d<=2;d++){const p=3.424+d*.077;t.box([f*1.127,.032,u*p],[.481,.032,.031],d?6308661:x.brass),t.box([u*p,.032,f*1.127],[.031,.032,.481],d?5525843:x.brass)}for(const d of C){const p=f*1.318+d*.177;t.box([p,.049,u*4.237],[.051,.102,.642],x.bronze,.01,v.brush),t.box([p,.108,u*4.246],[.017,.021,.58],x.brass);for(let m=0;m<3;m++){const g=u*(4.116+m*.157);t.link([p,.089,g],[p,.181,g],.035,m===1?x.copper:x.nickel)}}t.box([f*1.33,.144,u*5.63],[.404,.303,.335],x.copper,.019,v.brush),t.box([f*1.33,.319,u*5.63],[.3,.065,.253],x.gold,.02,v.steel),t.light([f*1.33,.365,u*5.63],[.169,.029,.102],x.amber,1.29,h*.43)}t.light([u*2.912,.152,0],[.015,.016,5.822],x.cyan,1.51),t.light([0,.152,u*2.914],[5.839,.016,.015],16751416,1.46);for(let h=0;h<3;h++){const f=2.956+h*.054;t.box([u*f,.158,0],[.038,.049,5.978],h===1?x.iron:x.copper,.008,v.brush),t.box([0,.154,u*f],[5.852,.051,.036],h===1?x.iron:x.brass,.008,v.brush)}}t.build()}function aa(c,t){const e=new Y({uniforms:c.u,transparent:!0,depthWrite:!1,vertexShader:rt+`
    varying vec3 p,n,local,extent;
    void main(){
      mat4 m=partModel()*instanceMatrix;
      p=(m*vec4(position,1.)).xyz;
      n=normalize(mat3(m)*normal);
      extent=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz));
      local=position*extent;
      gl_Position=toClip(uLocalView*vec4(p,1.));
    }`,fragmentShader:ht+Ut+`
    varying vec3 p,n,local,extent;
    void main(){
      vec3 v=normalize(uEye-p);
      vec3 N=normalize(n);
      float fres=pow5(1.-sat(abs(dot(N,v))));
      vec3 edge=max(vec3(.00001),.5*extent-abs(local));
      float d=max(max(min(edge.x,edge.z),min(edge.x,edge.y)),min(edge.y,edge.z));
      float highlight=gauss(d/max(.0071,fwidth(d)));
      vec3 glass=environment(uBasis*reflect(-v,N),.087)*(.029+.495*fres);
      glass+=vec3(.073,.171,.201)*(.18+.87*highlight);
      glass+=vec3(.12,.21,.278)*fres;
      if(uMode==2)glass=vec3(.21);
      gl_FragColor=vec4(glass,.028+.134*fres+.51*highlight);
    }`}),s=new Ti(new be,e,t.length),i=new X;t.forEach(([n,r,o,a,l,u],h)=>{s.setMatrixAt(h,i.makeScale(a,l,u).setPosition(n,r,o))}),c.scene.add(s)}function la(c){const t=it(1386412),e=it(46725),s=[],i=new Nt(c);i.box([0,-.43,0],[40,.72,41],1119526,0,{kind:0,heat:.13});for(let n=0;n<54;n++){const r=(n-26.5)*.52;i.box([r,-.059,0],[.43,.06,30],2762288),i.box([0,-.02,r],[30,.021,.32],1843508)}for(let n=-6;n<=8;n++)for(let r=-7;r<=11;r++){if(n>=-4&&n<=4&&r<6)continue;const o=1.846*n,a=1.85*r,l=(.45+t()*1.46)*Math.min(4,Math.max(1,.629*(r-5),Math.abs(n)-4)),u=de[Math.floor(t()*de.length)];i.box([o,l*.5,a],[1.801,l,1.757],2501165,.048,v.steel),i.box([o,l+.033,a],[1.724,.095,1.68],u,.014,v.brush),i.box([o,l+.134,a],[1.49,.14,1.526],1514786,.014,v.steel);const h=t()>.48;for(let f=-4;f<=4;f++){const d=.149*f,p=h?0:d,m=h?d:0;i.box([o+p,l+.239,a+m],h?[1.29,.052,.082]:[.081,.052,1.278],f%3?u:x.brass),i.box([o+p+.04,l+.276,a+m-.046],h?[.867,.014,.017]:[.017,.014,.887],x.nickel),f%3===0&&i.add("bead",[o+p+.413,l+.286,a+m-.34],[.047,.026,.047],x.brass,0,v.steel),Math.abs(f)===4&&i.light([o+p,l+.271,a+m],h?[1.26,.017,.022]:[.022,.016,1.243],f>0?x.amber:x.ice,.94,t())}for(const f of C){const d=f<0?x.gold:x.copper;i.link([o+f*.731,.062,a+.718],[o+f*.731,l+.48,a+.718],.091,d),i.box([o+f*.739,l+.22,a],[.154,.174,1.264],x.bronze);for(const p of[-.47,.47])i.box([o+p,l*.5,a+f*.882],[.061,l,.06],e()>.4?x.bronze:x.gun),i.box([o+p,l+.032,a+f*.867],[.147,.112,.091],9004103);for(let p=0;p<3;p++){const m=l*(p+1)/4;i.box([o,m,a+f*.876],[1.586,.037,.044],u),i.box([o+f*.897,m,a],[.045,.037,1.554],x.gun)}}}for(let n=-12;n<=12;n++){const r=.583*n,o=8.63+.188*n;i.box([r,.142,9.746],[.309,.219,4.479],x.bronze),i.link([r,.06,9.041],[r,1.13,9.041],.144,x.copper),i.box([r,.384,9.925],[.13,.127,4.019],x.copper),i.box([r,.474,9.94],[.064,.041,3.361],x.gold),i.box([r,1.16,9.042],[.362,.109,.372],x.brass),n%2===0&&i.light([r,1.23,9.042],[.26,.027,.11],x.cyan,2.408,o)}for(const n of C){for(let r=-16;r<11;r++){const o=r*1.034,a=3.326+.17*Math.sin(r*1.742+.24*n)+t()*.37,l=r>3?3+Math.floor(t()*4):8+Math.floor(t()*5);for(let u=0;u<l;u++){const h=.213+.308*u,f=a+u*.073,d=.093+.009*u,p=de[(u+Math.floor(t()*5))%de.length],m={...v.brush,heat:.32+.31*t(),phase:u+.21*r},g=n*f;if(s.push([g+n*.819,h-.122,o,1.774,.068,1.026]),u%2===0){const y=1.09+t()*1.65;for(let M=-1;M<=1;M++){i.box([g+n*y*.5,h,o+M*.31],[y,d,.219],p,.024,m),i.box([g,h-.015,o+M*.31],[.039,d*.86,.128],5250829);for(const b of C)i.box([g+n*y*.5,h+d*.51,o+M*.31+b*.06],[y*.935,.009,.014],b>0?x.brass:6371616);i.box([g-n*.022,h-.013,o+M*.31],[.017,d*.55,.073],x.gun),t()>.55&&i.light([g-n*.032,h,o+M*.31],[.009,.024,.068],u%4?x.amber:x.ice,2.36,t()*6)}}else for(let y=0;y<4;y++){const M=g+n*(.08+y*.342);i.box([M,h,o],[.224,d,1.031],y===2?x.gun:p,.018,m),i.box([M-n*.056,h+d*.509,o],[.019,.007,1.018],14522463,0,v.steel),i.box([M+n*.059,h+d*.509,o],[.024,.008,1.017],7684651),y===0&&(i.box([M-n*.118,h+.019,o],[.034,.052,1.019],5777169),t()>.5&&i.light([M-n*.14,h+.022,o],[.012,.024,.929],16752419,1.18,t()*5))}for(let y=-1;y<2;y++){const M=g+n*(.074+(y===0?.371:0)),b=o+y*.31;i.link([M,h-.302,b],[M,h,b],.059,y===0?9868948:7828596,v.steel),i.link([M,h-.108,b],[M,h-.064,b],.073,x.bronze,v.steel),i.link([M,h-.243,b],[M,h-.217,b],.071,x.brass,v.steel)}}if(r%2===0){const h=[n*(a+.091),l*.302,o][1]+.394;for(let d=-1;d<=1;d++){const p=n*(a+d*.174);i.link([p,0,o],[p,h,o],.051,d===0?x.nickel:12350023,v.steel,"round");for(let m=.234;m<h;m+=.612)i.link([p,m-.045,o],[p,m+.028,o],.074,x.brass,v.brush),i.link([p,m-.064,o],[p,m-.042,o],.075,x.iron,v.steel);i.link([p,h-.187,o],[p,h,o],.088,x.gold,v.steel)}const f=n*(a-.26);i.box([f+n*1.591,h,o],[3.203,.166,.417],11891787,.034,v.brush),i.box([f+n*.274,h+.08,o],[.556,.111,.48],10644818,.016,v.steel),i.box([f+n*.274,h+.136,o],[.462,.021,.283],5586486,.009,v.brush);for(const d of C){i.box([f+n*1.747,h+.094,o+d*.126],[2.276,.016,.035],x.brass,.005,v.brush),i.box([f+n*1.747,h+.092,o+d*.063],[2.289,.016,.041],x.iron,.006),i.box([f+n*1.747,h-.024,o+d*.21],[2.682,.016,.011],x.gold);for(let p=-1;p<=1;p++)i.link([f+n*(.264+.131*p),h+.126,o+d*.093],[f+n*(.264+.131*p),h+.161,o+d*.093],.031,12424554,v.steel)}i.box([n*(a+2.895),h*.5,o],[.315,h,.317],x.bronze,.036),i.light([f+n*.273,h+.151,o],[.372,.011,.032],n<0?x.amber:x.cyan,1.98,t()*4),i.halo([f+n*.273,h+.163,o],.82,n<0?x.amber:x.cyan,.284,.746),s.push([f+n*1.589,h-.145,o,3.161,.065,.649])}for(let u=0;u<4;u++){const h=n*(6.28+u*.78+t()*.29),f=.95+t()*(r>4?1.4:6.19);ra(i,n,h,f,o,t,e)}}for(let r=0;r<12;r++){const o=.223+r*.31,a=n*(3.14+.094*r);if(r%3===0&&i.pipe([[a,o,5.3],[a,o,3.697],[a,o,1.516],[a,o,-3.321],[a,o,-13]],.027,r===6?x.cyan:16745513,{kind:7,strength:1.04,phase:.21*r,rings:6}),!(n>0))for(let l=0;l<2;l++){const u=-4.723-.292*r-l*.247;i.box([0,o,u],[12,.138,.184],l?x.copper:10180136,.021,v.brush),i.box([0,o+.042,u+.092],[11.1,.014,.025],x.gold),i.box([0,o-.028,u+.092],[11.1,.011,.013],x.gun),r%3===0&&i.light([0,o+.078,u+.093],[10.8,.009,.021],x.amber,1.69);for(let h=-8;h<=8;h++){const f=h*.631;i.link([f,.13,u],[f,o,u],.038,x.gun),i.link([f,o+.048,u],[f,o+.085,u],.052,x.nickel),i.box([f,o-.011,u+.106],[.093,.066,.035],x.bronze,.011),i.box([f,o-.013,u+.124],[.06,.039,.011],x.brass),(h+r)%4===0&&i.light([f,o-.013,u+.134],[.042,.017,.006],x.ice,1.68,t())}s.push([0,o-.107,u,10.68,.039,.23])}}}for(let n=0;n<5;n++){const r=5.82+n*.34,o=.236+n*.331;i.box([0,o,r],[10.154,.211,.266],n%2?x.bronze:x.copper,.026,v.brush),i.box([0,o+.118,r],[10,.022,.072],x.brass);for(let a=-8;a<=8;a++)i.link([a*.592,.061,r],[a*.592,o,r],.088,x.copper)}aa(c,s),i.build()}function ca(c){const t=Qs(c.scene,Ui);t.scale.setScalar(1/De[3]),t.name="macLogic";const e=new Nt(c,t),s=it(51113);e.box([0,-47,0],[124,67,124],1645601,2.3,v.steel),e.box([0,-14,0],[122,14,122],1513500,2,v.steel);for(const i of C){e.box([i*60,-8,0],[3.8,14,121],10249287,.72,v.brush),e.box([0,-8,i*60],[119,14,3.8],8475193,.72,v.brush),e.box([i*56,-2,0],[4.11,5.06,115],x.iron,.25,v.brush),e.box([0,-2,i*56],[115,5.06,4.11],x.iron,.25,v.brush);for(let n=-2;n<=2;n++){const r=n*18.6;e.box([i*63,-8,r],[8.3,6.32,9.7],x.bronze,.8,v.brush),e.box([r,-8,i*63],[9.7,6.32,8.3],x.bronze,.8,v.brush);for(let o=-1;o<=1;o++){const a=r+o*2.81;for(const l of[-8.42,-5.46,-2.66]){const u=l===-2.66,h=u?x.nickel:9656369;e.box([i*63.23,l,a],[2.24,u?.56:2.84,2.14],h,.21,v.brush),e.box([a,l,i*63.23],[2.14,u?.56:2.84,2.24],h,.21,v.brush)}e.box([i*61.44,-2.76,a],[5.491,.479,.981],x.brass,.122,v.brush),e.box([a,-2.76,i*61.44],[.981,.479,5.491],x.brass,.122,v.brush)}}for(let n=0;n<3;n++){const r=i*(54.66+n*1.17),o=n===1?x.cyan:x.gold,a=n===1?{kind:9.2}:v.brush;e.box([r,.66,0],[.402,.314,113],o,.092,a),e.box([0,.66,r],[113,.314,.402],o,.092,a)}for(let n=-17;n<=17;n++){const r=n*3.18;e.box([i*60,-.21,r],[1.486,1.87,1.68],x.gun,.17,v.brush),e.box([r,-.21,i*60],[1.68,1.87,1.486],x.gun,.17,v.brush),e.box([i*59.28,.51,r],[3.785,.97,.756],x.brass,.14,v.steel),e.box([r,.51,i*59.28],[.756,.97,3.785],x.brass,.14,v.steel)}}for(let i=-4;i<=4;i++)for(let n=-4;n<=4;n++){if(i===0&&n===0)continue;const r=i*12,o=n*12,l=s()*1.08-.619-.68,u=Math.abs(i+n)%3===1,h=(m,g,y,M,b,w,S,k=0,A=v.steel)=>{e.box([r+(u?y:m),l+g,o+(u?m:y)],u?[w,b,M]:[M,b,w],S,k,A)},f=(m,g,y,M,b,w)=>{const S=r+(u?y:m),k=o+(u?m:y);e.link([S,l+g,k],[S,l+g+b,k],M,w,v.brush)},d=de[Math.floor(s()*de.length)];h(0,-3.37,0,11.03,6.77,11.03,x.iron,.246),h(0,-.69,0,11.12,.197,11.12,9000249,.087,v.brush),h(0,-.23,0,10.896,.357,10.91,4539203,.091),h(0,.024,0,10.48,.223,10.48,1055010,.096,v.crystal);for(const m of C){h(0,.19,m*4.938,9.964,.154,.163,d,.038,v.brush),h(m*4.926,.237,0,.121,.259,9.72,x.brass,.024),h(m*4.312,.294,0,.775,.281,9.263,2499626,.063,v.brush);for(let g=-1;g<=1;g++)h(m*4.308+g*.238,.523,0,.127,.127,8.935,g===0?x.gun:d,.028,v.brush);for(let g=-5;g<=5;g++)h(m*4.217,.574,g*.784,1.087,.113,.16,g%2?x.nickel:x.gun);for(const g of C)f(m*4.242,.112,g*4.513,.362,.776,x.iron),f(m*4.242,.75,g*4.513,.275,.228,x.brass),f(m*4.242,.975,g*4.513,.161,.027,3351841)}const p=(i*3+n)%4===0?4:3;for(let m=0;m<p;m++){const g=8.94/p,y=(m-(p-1)*.5)*g;h(0,.254,y,7.453,.21,g-.27,3488578,.08,v.steel),h(0,.376,y,7.336,.11,g-.384,1251363,0,v.crystal),h(0,.597,y,4.393,.265,g*.364,1716287,.091,v.crystal);for(const b of C){h(b*2.786,.759,y,1.252,.717,g*.593,5986903,.108,v.brush),h(b*2.786,1.12,y,1.108,.131,g*.489,d,.056,v.steel),f(b*2.733,1.173,y,.225,.075,x.brass),h(b*2.733,1.276,y,.137,.057,g*.53,x.gun);for(let w=-2;w<=2;w++)h(b*1.291,.741,y+.143*w,1.823,.052,w?.046:.094,w?6254965:x.cyan,0,w?v.steel:{kind:9.2,phase:s()});for(const w of C)h(b*2.122,.802,y+w*.311,.194,.173,.115,12485462),h(b*3.615,.602,y+w*.374,.591,.151,.224,10057304),h(b*2.831,1.193,y+w*.323,.893,.029,.041,5451288),Math.abs(i)+Math.abs(n)<5&&(f(b*3.184,1.053,y+w*.333,.073,.174,x.brass),f(b*3.184,1.227,y+w*.333,.049,.021,x.nickel));h(0,.543,y+b*(g*.403),6.939,.076,.072,d),h(b*1.87,.582,y+b*(g*.354),2.804,.062,.053,x.nickel)}const M=p===3?1.4:.993;h(0,.69,y,1.615,.61,M+.12,6906212,.048),h(0,1.012,y,1.407,.146,M,11435586,.029,v.brush),h(0,1.135,y,1.217,.123,M*.762,2631979,.049),h(0,1.271,y,.947,.113,M*.574,x.brass,.036,v.brush),h(0,1.327,y,.729,.049,.086,x.iron),h(0,1.368,y,.224,.048,.197,8733473);for(const b of C)h(b*.362,1.339,y,.037,.029,M*.56,x.gun);s()>.64&&h(0,1.362,y,.319,.051,.056,x.ice,0,{kind:9.2})}h(0,1.397,0,.111,.073,9.47,x.copper),h(0,1.444,0,.046,.035,9.354,x.amber,0,{kind:9.2});for(const m of C)f(0,.178,4.676*m,.17,1.196,9989452),f(0,1.381,4.676*m,.141,.076,x.brass),h(m*3.953,.591,0,.09,.121,8.471,x.gun),h(m*3.953,.673,0,.041,.059,8.349,x.cyan,0,{kind:9.2})}for(let i=-5;i<=4;i++){const n=i*12+6,r=Math.abs(n)<8?.638:1;e.box([0,-.728,n],[113,1.246,.721],x.iron,.113),e.box([n,-.68,0],[.703,1.319,112.78],2106407,.113);for(const o of C)e.box([0,.213,n+o*.266],[110.91,.212,.163],x.brass,.036,v.brush),e.box([n+o*.257,.613,0],[.178,.251,110.41],x.bronze,.042,v.brush);e.pipe([[-58,.361,n],[-29,.361,n],[0,.361,n],[58,.361,n]],.119,x.cyan,{kind:6.24,strength:1.169*r,phase:.143*i,steps:8,rings:6}),e.pipe([[n,.691,-58],[n,.691,0],[n,.691,58]],.109,x.amber,{kind:6.24,strength:1.046*r,phase:.143*i,steps:8,rings:6})}for(const i of C){e.box([i*6.29,-3.416,0],[.598,7.148,10.54],1186873,.107,v.steel);for(let n=-4;n<=4;n++){const r=n*.951;e.box([i*5.974,-2.984,r],[.41,5.884,.744],3686490,.064,v.brush),e.box([i*5.899,-2.891,r],[.39,5.726,.506],x.copper,.052,v.brush),e.box([i*6.924,-.14,r],[2.382,.208,.429],x.brass,.019,v.brush),e.box([i*5.881,-.148,r],[.432,.401,.497],x.gold,.062,v.steel),e.light([i*5.768,-2.861,r+.324],[.077,5.571,.042],x.blue,.443,.21*n);for(let o=-2;o<=2;o++){const a=o*.61-2;e.box([i*5.659,a,r],[.522,.305,.461],n%3?x.bronze:x.copper,.054,v.brush),e.box([i*5.382,a,r],[.112,.226,.343],x.gold,.037,v.brush),e.box([i*5.316,a,r],[.056,.149,.244],x.nickel,.02,v.steel),o%2===0&&e.light([i*5.273,a,r],[.039,.048,.178],x.amber,.68,n*.091)}}for(let n=-2;n<=2;n++)e.box([i*5.661,n*.61-2,0],[.152,.144,9.34],x.copper,.033,v.brush)}for(const i of C)for(let n=-5;n<=5;n++){const r=.966*n,o=-2.603+s()*.612;e.box([r,o,i*5.577],[.878,6.739,.488],x.gun,.095,v.brush);for(let a=-2;a<=2;a++)e.box([r+.168*a,o,i*5.317],[.104,6.263,.127],(a+n)%3?x.copper:x.gold,.031,v.brush),a%2===0&&e.light([r+.168*a,o,i*5.24],[.043,5.956,.029],x.cyan,.265,s())}e.build()}function ha(){const c=new Ve(3,{fog:na,mist:.018});return oa(c),la(c),ca(c),We(c,1056,11,532,.24),c.labels=[[[1.722,.28,-.223],"12 × 12 MAC array","D = A × B + C"],[[-4.16,2.731,-.743],"M1 – M12","Copper interconnect"]],c}var ua=`varying vec3 p,n,localP;
varying float depth;
uniform int layer;

// Narrow cut through the deposited layers of the front facet.
float rc(vec2 xy,vec2 rad,float r) {
  vec2 t=abs(xy)-rad+r;
  return length(max(t,0.))+min(max(t.x,t.y),0.)-r;
}
void main(){
  vec3 N=normalize(n), v=normalize(uEye-p);
  if(!gl_FrontFacing) N=-N;
  float nv=sat(dot(v,N)), angle=1.-nv;
  float field=uGate*.77+uBurst*.28;
  float side=abs(p.x),center=abs(localP.y);
  float lip=rc(localP.xy,vec2(1.015,.248),.052);
  float outline=gauss(lip*102.);
  float alpha=1.;
  vec2 specimen=p.xy+vec2(p.z*.24,p.z*.819);
  vec4 grain=texture2D(uSurface,specimen*vec2(.77,1.452));
  vec3 c=vec3(0.);
  if(layer==0||layer==3||layer==4){
    if(layer!=4&&p.z>1.006&&lip<0.)discard;
    float lining=layer==3?1.:0.;
    float bands=sin(190.*p.z+3.*grain.b);
    vec3 k=mix(vec3(.907,.409,.094),vec3(.123,.109,.103),lining);
    if(layer==4)k=vec3(.32,.255,.173);
    float rough=.236+.176*(grain.r-.5)+.046*lining;
    vec3 brushed=polish(N,grain,layer==0?.138:.05);
    c=metal(k,brushed,v,p,rough,.964)*.713;
    float graze=gauss((center-.397)*81.);
    // The channel and gate cast colored reflections in the gap.
    float warm=gauss((p.z-.943)*5.)*max(0.,N.y)*.26;
    vec3 ray=uBasis*reflect(-v,brushed);
    c+=k*(.034+.081*graze+.139*sat(N.y)*(.76+.24*bands)+warm);
    float edge=gauss((side-1.165)*74.);
    c+=k*(.09+.36*pow5(angle))*field*(.75+edge);
    c+=vec3(.028,.252,.331)*gauss((center-.265)*47.)*(.027+.26*field);
    c+=k*(.123+.451*field)*outline*step(1.,p.z);
    float anis=abs(ray.y-.376-.218*ray.x);
    c+=k*stripPanel(ray.x+.46,.042,.032)*.627;
    c+=vec3(.776,.636,.401)*stripPanel(anis,.036,.081)*(.33+grain.r+.314*N.y)*(layer==0?1.:.213);
    // Cool reflected strip just inside the warm high-κ lip.
    float bevel=stripPanel(ray.z-.256*ray.x+.47*ray.y-.518,.015,.037);
    c+=vec3(.793,.819,.892)*bevel*(.047+.335*pow5(angle))*(.55+.68*grain.r);
    c+=vec3(.74,.563,.356)*gauss((lip-.025)*186.)*(.18+.12*sat(v.x))*step(1.117,p.z);
    float barrier=gauss((center-.361)*111.);
    c*=1.-barrier*.133;
    c+=vec3(.047,.17,.216)*gauss((center-.243)*124.)*field;
    c*=.44+.56*smoothstep(-1.12,.71,p.z);
    // Keep the unresolved gold edge visible across a wide pixel cone.
    float footprint=smoothstep(.021,.143,length(fwidth(localP)));
    c+=k*.286*footprint*(.59+.41*field);
    if(uMode>=3) c=vec3(.08,.44,.7)*(.081+outline+.63*angle+.26*edge);
  }else if(layer==1){
    // Reflection at air / dielectric, a second, offset interface and a
    // subtle field-dependent tint from light carried along the nanosheet.
    vec3 ray=refract(-v,N,.512);
    vec3 refl=uBasis*reflect(-v,N);
    float steps=gauss((side-1.331)*96.);
    float exitLine=gauss((center-.189)*125.);
    float f=.059+.941*pow5(angle);
    vec3 glints=environment(refl,.131)*f+environment(uBasis*ray,.224)*.117;
    float fr=gauss((ray.x+.296)*25.);
    vec3 transmitted=mix(vec3(.002,.017,.034),vec3(.044,.163,.271),angle);
    c=glints*(.526+.34*fr)+transmitted*.48;
    c+=vec3(.171,.713,1.19)*(steps*.477+exitLine*.32+angle*.194)*(.44+field);
    c+=vec3(.54,.85,.92)*gauss((p.z-1.064)*81.)*.15;
    c+=vec3(.617,.714,.83)*gauss((refl.x+.472)*42.)*gauss((refl.y+.21)*4.)*1.23;
    // The light caught in the long, glancing path through the edge of
    // the sleeve hides the supports across the far side of the well.
    float edgeF=smoothstep(.142,.218,center);
    alpha=.097+.036*field+.34*angle+.34*edgeF+.224*steps;
    alpha=mix(alpha,.989,edgeF*smoothstep(.24,.64,angle));
    if(uMode==3)alpha*=.32;
  }else{
    vec3 R=uBasis*reflect(-v,N),T=uBasis*refract(-v,N,.347);
    vec3 F=schlick(vec3(.074,.112,.157),nv);
    vec3 body=vec3(.001,.009,.024);
    float light=abs(N.z),face=sat(N.y);
    float etching=sin(97.*p.x+12.*p.z)*sin(198.*specimen.y);
    float mask=1.-smoothstep(.011,.052,fwidth(p.x));
    vec3 scatter=environment(T,.26)*vec3(.012,.069,.126);
    c=body+F*environment(R,.17)*.233+scatter*(.321+.22*grain.g);
    c+=vec3(.008,.061,.142)*(.102+.18*field)*(.35+grain.b+.17*mask*etching);
    float top=gauss((center-.115)*234.);
    float bank=gauss((abs(p.y)-.122)*230.)*(1.-smoothstep(.452,.534,side));
    float running=gauss((fract(p.x*2.-uBiasTime*2.13+sign(p.y)*.1)-.5)*13.);
    c+=vec3(.021,.356,.821)*(.126+.784*field)*(.498*top+.141*pow5(angle)+.042*light);
    c+=vec3(.165,.991,1.483)*bank*(.35+field*(.66+1.6*running));
    // Fine lattice channels seen through the anti-reflection layer.
    float lane=p.z*39.;
    float lattice=gauss((fract(lane)-.5)*6.)*(1.-smoothstep(.29,1.,fwidth(lane)));
    c+=vec3(.081,.267,.357)*lattice*face*(.15+.64*field);
    vec2 sites=p.xz*24.;
    float footprint=length(fwidth(sites));
    sites.x+=.5*mod(floor(sites.y),2.);
    float crystallite=gauss(8.*length(fract(sites)-.5))*(1.-smoothstep(.38,1.16,footprint));
    float front=gauss((p.z-.352)*3.8);
    float streak=gauss(43.*(fract(p.z*6.71)-.5))*gauss((fract(p.x*.69+.473*p.z-uBiasTime)-.5)*3.21);
    c+=vec3(.314,.689,1.073)*face*(crystallite*.091+.029*front*front+streak*.661*field);
    c+=vec3(.158,.372,.546)*face*pow(sat(.48+.52*cos((p.z-.27*p.x)*11.)),9.)*.068;
    float strands=0.;
    for(int i=0;i<5;i++){
      float fi=float(i);
      float y=(fi-2.)*.035-.005*sin(p.x*(5.+fi*.4)+uTime*2.81+fi*4.3);
      if(layer==5){
        float flare=1.-smoothstep(.022,.719,abs(p.x));
        y=mix(y,sign(fi-1.86)*(.049+.019*abs(fi-2.)),flare*.901);
      }
      float d=localP.y-y;
      float u=p.x*(.771+.124*fi)-uBiasTime*(1.3+.56*fi)-uTime*.19;
      float glint=gauss((fract(u+.268*fi)-.5)*7.);
      float spread=max(.0027,fwidth(localP.y)*.463);
      strands+=gauss(d/spread)*(.259+1.746*glint)*.0034/spread;
      strands+=gauss((d+.0051)/spread)*(.031+.271*glint)*.0034/spread;
    }
    c+=vec3(.141,.819,1.47)*strands*light*(.11+field);
    c+=vec3(1.,.351,.062)*burstAt(p.x/6.+.5);
    c*=mix(1.,.48,smoothstep(2.12,2.72,side));
    if(uMode==3)c*=.37;
  }
  if(uMode==2){
    float drift=noise(vec2(p.x*2.82,p.z*1.37+p.y*3.25)-uTime*.11);
    float hotspot=gauss((abs(p.x)-1.)*2.14);
    float heat=layer==0?.321:layer==1?.41:.527;
    c=vec3(heat+.181*field+.038*grain.r+.08*angle+.063*drift+.082*hotspot);
  }
  // A cleaved section of the middle nanosheet. The deposited films
  // thin out on approach to the cleavage *in material coordinates*.
  // Nothing here depends on camera distance or on the zoom timeline.
  if(layer==5||layer==1) {
    float thickness=smoothstep(.039,.183,length(p.xy));
    float coating=thickness*(.191+.809*smoothstep(.037,.472,side));
    coating+=.196*smoothstep(.04,.079,abs(p.y))*gauss(p.x*3.97);
    if(layer==1)coating=smoothstep(.091,.665,side);
    float cleave=smoothstep(.54,.825,p.z)*(1.-smoothstep(.082,.123,abs(p.y)));
    alpha*=mix(1.,coating,cleave);
    c+=vec3(.037,.24,.423)*(.139+.182*field)*cleave*gauss(side*2.17);
    float edge=gauss((abs(p.y)-.091)*101.)*gauss(p.x*2.01);
    c+=vec3(.091,.472,.861)*edge*(.146+.287*field);
    if(alpha<.0001)discard;
  }
  gl_FragColor=vec4(foggy(c,depth),clamp(alpha,0.,1.));
}
`,fa=`varying vec3 p,n,localP;
varying vec4 edge;
varying float depth;
uniform float side;
void main(){
  vec3 v=normalize(uEye-p),N=normalize(n);
  vec2 uv=vec2(localP.x+.55*p.z,localP.y-.37*p.z);
  vec4 g=texture2D(uSurface,uv*vec2(.514,.94));
  float d=edge.x;
  float edgeWidth=max(.0001,fwidth(d)*.5);
  float facet=gauss(d/(.0091+edgeWidth));
  float ridge=facet*.0091/(.0091+edgeWidth);
  vec3 bevel=normalize(N-edge.yzw*(facet*.31));
  float nv=sat(dot(bevel,v)),f=pow5(1.-nv);
  // The growth vector follows each face. Thin stepped terraces bound
  // a darker, slightly translucent, monocrystalline interior.
  vec3 tangent=tangentOf(N);
  vec3 t=cross(N,tangent);
  float slope=dot(t,localP);
  float phase=dot(vec3(37.453,9.16,23.21),N);
  vec2 texel=vec2(dot(tangent,localP),slope);
  float grain=noise(uv*17.43);
  float w=slope+.22*dot(tangent,localP);
  float cycles=w*83.+.13*g.r;
  float growth=sin(cycles*6.283+phase)*(1.-smoothstep(.29,.84,fwidth(cycles)));
  float bands=w*44.391+.379*grain+.067*(g.r-.5);
  float stepEdge=gauss((fract(bands)-.43)*12.68)*(1.-smoothstep(.29,.735,fwidth(bands)));
  vec3 skin=normalize(polish(bevel,g,.116)+t*(.019*growth+.032*stepEdge));
  vec3 r=uBasis*reflect(-v,skin);
  vec3 ray=refract(-v,skin,.294);
  float plane=dot(N,normalize(vec3(-.354,.733,.468)));
  float lobe=.5+.5*sin(phase);
  vec3 albedo=mix(vec3(.009,.018,.032),vec3(.103,.149,.203),sat(.287+.541*plane+.151*lobe));
  vec3 c=metal(albedo,skin,v,p,.192+.126*(g.r-.49),.827)*.61;
  c+=environment(r,.116)*vec3(.011,.017,.022);
  float up=gauss((r.y+.137*r.z-.251)*17.);
  c+=vec3(.086,.128,.213)*(up*.52+f)*(1.+.26*growth);
  // Partially reflected light inside the epitaxy. The virtual adjacent
  // growth fronts shift with view angle, including on the darker faces.
  vec3 ref=localP+ray*(.16+.381*lobe);
  float crease=abs(abs(ref.x)+abs(ref.z)*.42-1.093);
  float inner=gauss((crease-.274)*13.)+.63*gauss((crease-.207)*57.);
  float vein=sin(18.*ref.y+19.367*crease+phase*.045);
  c+=vec3(.009,.037,.114)*(.574*inner+.124*(vein+.881)+.074*grain)*sat(nv);
  float haze=noise(texel*3.981+grain*.053);
  c*=.77+.077*growth+.184*(g.b-.5)+.183*haze-.17*stepEdge;
  c+=vec3(.027,.048,.077)*stepEdge*(.293+.41*inner);
  c+=vec3(.124,.245,.37)*ridge*(.064+.716*f+.352*sat(plane));
  c+=vec3(.751,.893,.956)*ridge*(.146+.393*lobe)*gauss((r.x+.345)*7.);
  float card=r.z-.15*r.y-.084;
  float gloss=stripPanel(card,.051,.072)*(.079+.21*lobe)*sat(plane+.61);
  float split=gauss((d-.018)*154.)*sat(.391+.497*plane);
  c+=vec3(.43,.67,.99)*gloss;
  c+=vec3(.821,.87,.969)*ridge*(.071+.117*sat(plane+.284))*sat(1.03-abs(N.x)*.647);
  c*=1.-.339*split;
  // Warm reflection of the lower contact at the outer extremity.
  c+=vec3(.052,.031,.024)*gauss((r.y+.673)*6.)*gauss((abs(p.x)-4.232)*1.49);
  float fleck=pow(sat((g.b-.47)*1.95),5.);
  c+=vec3(.617,.685,.741)*fleck;
  // Each sheet terminates at its own crystal front.
  float dist=abs(p.y-1.166*clamp(floor(p.y/1.166+.5),-1.,1.));
  float inlet=gauss((abs(p.x)-2.595)*2.63)*gauss(dist*5.72);
  float injection=inlet*(.054+.923*uGate);
  c+=vec3(.023,.52,1.17)*injection*(.187+g.b*.776);
  c+=vec3(.076,.453,1.)*injection*gauss(dist*35.)*(.17+.28*grain);
  float rim=gauss((r.x+.764)*7.)+gauss((r.x-.312)*16.);
  c+=mix(vec3(.056,.186,.331),vec3(.342,.192,.093),.489+.327*side)*rim*(.22+.58*f);
  c*=.35+.65*smoothstep(-2.12,-1.446,p.y);
  c*=.29+.71*smoothstep(.0,.437,1.839-p.y);
  c+=vec3(1.,.417,.054)*burstAt(side*.38+.5)*(.42+.67*inlet);
  if(uMode==2)c=vec3(.329+.03*g.b+.165*uGate+.224*inlet+.051*noise(p.xy*2.));
  if(uMode>=3)c=vec3(.035,.283,.584)*(.11+f+.63*ridge+.38*injection);
  gl_FragColor=vec4(foggy(c,depth),1.);
}
`;function da(c,t){const{n:e,height:s}=c,i=e.clone().multiplyScalar(s),n=Q(Math.abs(e.y)>.95?1:0,Math.abs(e.y)>.95?0:1,0).cross(e).normalize(),r=Q().crossVectors(e,n);let o=[[-5,-5],[5,-5],[5,5],[-5,5]].map(([a,l])=>i.clone().addScaledVector(n,a).addScaledVector(r,l));for(const a of t){if(c===a)continue;const l=[];for(const[u,h]of o.entries()){const f=o.at(u-1),d=h.dot(a.n)-a.height,p=f.dot(a.n)-a.height;d>0!=p>0&&l.push(f.clone().lerp(h,p/(p-d))),d<=0&&l.push(h)}if(o=l,o.length<3)return[]}return o}function pa(c){const t=it(112463+c),e=[],s=[],i=[];for(const r of[-1,0,1]){const o=[],a=(u,h,f,d,p)=>{const m=Q(u/1.089,h/.768,f/1.326);m.add(Q(t()-.5,t()-.5,t()-.5).multiplyScalar(p));const g=d/m.length();o.push({n:m.normalize(),height:g})};for(const u of C){a(u,0,0,.968+.074*t(),.183),a(0,u,0,1.022,.054),a(0,0,u,.976+.093*t(),.263);for(const h of C){a(u,h,0,1.606+.197*t(),.074),a(u,0,h,1.406+.271*t(),.116),a(0,u,h,1.463+.311*t(),.091);for(const f of C)a(u,h,f,1.9+.306*t(),.141),a(u,h*.46,f*1.97,2.411+.18*t(),.061)}}const l=r*1.166-.052;for(const u of o){const h=da(u,o);if(!h.length)continue;const f=h.reduce((d,p)=>d.add(p),Q()).multiplyScalar(1/h.length);for(const[d,p]of h.entries()){const m=h.at(d-1),g=m.clone().sub(p);if(g.lengthSq()<1e-11)continue;const y=g.normalize().cross(u.n).normalize(),M=f.clone().sub(m).dot(y);for(const b of[f,m,p])e.push(b.x,b.y+l,b.z),s.push(...u.n.toArray()),i.push(b===f?Math.abs(M):0,y.x,y.y,y.z)}}}const n=new st;return n.setAttribute("position",new D(e,3)),n.setAttribute("normal",new D(s,3)),n.setAttribute("facetEdge",new D(i,4)),n}const cs=[-1.166,0,1.166];function ei(c,t,e,s){return t*=.5,e*=.5,c.moveTo(-t+s,-e).lineTo(t-s,-e).quadraticCurveTo(t,-e,t,-e+s).lineTo(t,e-s).quadraticCurveTo(t,e,t-s,e).lineTo(-t+s,e).quadraticCurveTo(-t,e,-t,e-s).lineTo(-t,-e+s).quadraticCurveTo(-t,-e,-t+s,-e)}function hs(c,t,e,s,i,n){const r=ei(new Oi,c,t,e);s&&r.holes.push(ei(new Hs,c-2*s,t-2*s,Math.max(.012,e-s)));const o=new Zs(r,{depth:i,curveSegments:8,steps:1,bevelEnabled:!0,bevelSegments:3,bevelThickness:n,bevelSize:n});return o.translate(0,0,-i*.5),o.rotateY(Math.PI/2),o}const er=rt+`
varying vec3 p,n,localP;
varying float depth;
void main(){
  localP=position;
  p=(partModel()*vec4(position,1.)).xyz;
  n=normalize(mat3(partModel())*normal);
  vec4 mv=uLocalView*vec4(p,1.);
  depth=-mv.z;
  gl_Position=toClip(mv);
}`,ma=ht+Ut+we+ua,us=8614234,Gi=3488062,Xi=13413241;function xa(){const c=ei(new Oi,2.126,.588,.083);return c.holes.push(ei(new Hs,2.022,.487,.061)),new Zs(c,{depth:.153,curveSegments:8,steps:1,bevelEnabled:!0,bevelThickness:.009,bevelSize:.008,bevelSegments:3})}function ga(c){const t=hs(2.626,.864,.212,.108,2.356,.026),e=hs(2.33,.567,.149,.033,2.548,.009),s=hs(2.192,.451,.179,.067,2.688,.011),i=hs(1.94,.217,.099,0,6.668,.018),n=xa(),r=hs(2.21,.483,.148,.095,.079,.005),o=[0,1,2,3,4,5].map(l=>new Y({uniforms:{...c.u,...ue({layer:l})},vertexShader:er,fragmentShader:ma,transparent:l===1||l===5,depthWrite:l!==1&&l!==5,side:l===5||l===1?0:2}));Object.assign(o[5],{blending:5,blendSrc:204,blendDst:205,blendSrcAlpha:200,blendDstAlpha:205});const a=new Nt(c);for(const l of cs){H(c.scene,t,o[0],[0,l,0]).layers.enable(2),H(c.scene,e,o[3],[0,l,0]),H(c.scene,n,o[4],[0,l,1.192]);const u=H(c.scene,s,o[1],[0,l,0]);u.renderOrder=3;const h=H(c.scene,i,o[l===0?5:2],[0,l,0]);h.layers.enable(2),l===0&&(h.renderOrder=2);for(const f of C){H(c.scene,r,o[3],[f*1.398,l,0]);for(const[d,p,m]of[[1.164,11960393,.024],[1.207,Gi,.031],[1.242,us,.018]]){for(const g of C)a.box([d*f,l+.325*g,0],[m,.131,2.32],p,.009,v.brush);a.box([d*f,l,1.224],[m,.617,.125],p,.009,v.steel)}if(a.halo([f*1.312,l,.967],.729,4775932,.217,.34),f<0)for(const d of C)for(let p=-1;p<=1;p++)a.box([0,l+d*(.322+p*.016),1.316],[2.033,.007,.014],p===0?7886134:16766091,.002,v.steel)}}H(c.scene,i,new Si({color:267553,side:1})),a.box([0,0,.675],[1.478,.221,.04],463385,.011,v.polymer),a.box([0,.076,-1.226],[2.351,3.526,.196],x.brass,.035,v.brush);for(const l of C){const u=l*.583;a.box([0,u,-.213],[2.337,.335,2.218],11831632,.03,v.brush),a.box([0,u,1.049],[2.137,.246,.275],6640186,.027,v.brush),a.box([0,u,1.187],[2.157,.123,.044],11700298,.014,v.steel);for(const h of C)a.box([h*1.118,u,.046],[.134,.351,2.474],us,.023,v.brush)}a.box([0,-1.866,-.112],[1.934,.61,2.304],us,.076,v.brush),a.box([0,-1.842,1.062],[1.769,.304,.053],Gi,.014,v.steel),a.box([0,-2.064,-.055],[2.364,.163,2.562],x.brass,.052,v.brush),a.box([0,1.753,-.172],[2.135,.321,1.938],us,.04,v.brush),a.box([0,1.934,-.172],[1.636,.092,1.621],x.gold,.025,v.brush),a.box([0,2.178,-.172],[1.541,.436,1.532],7699070,.053,v.brush),a.box([0,2.169,.594],[1.238,.28,.03],3356734,.014,v.steel);for(const l of C){a.box([l*.403,2.161,.612],[.277,.017,.009],Xi,.003,v.brush);for(const u of[-.068,.068])a.box([l*.403,2.161+u,.612],[.184,.013,.011],9475994,.002,v.steel)}fe(c.scene,"G",[0,2.166,.614],.141,.194,[0,0,0],"#dad4c9",.67),a.box([0,2.397,-.172],[1.61,.133,1.619],x.copper,.033,v.brush),a.box([0,2.475,-.172],[1.407,.08,1.449],13339754,.028,v.steel);for(let l=-5;l<=5;l++)a.box([l*.119,2.509,-.172],[.017,.018,1.351],Xi,.005,v.brush);a.build()}function ya(c){const t=new Nt(c);for(const e of C){const s=e*3.642,i=new Y({uniforms:{...c.u,...ue({side:e})},vertexShader:`attribute vec4 facetEdge; varying vec4 edge;
`+er.replace("localP=position;","edge=facetEdge;localP=position;"),fragmentShader:ht+Ut+we+fa,side:0});H(c.scene,pa(e),i,[s,0,0]).layers.enable(2);for(const[n,r,o,a,l,u]of[[-2.054,.253,1.802,2.446,Gi,.054],[-1.998,.058,1.741,2.324,us,.012],[1.767,.131,1.712,2.347,7829619,.048],[1.86,.117,1.763,2.384,3422013,.031],[1.925,.044,1.604,2.23,Xi,.011],[2.249,.656,1.537,2.119,8619913,.082],[2.582,.126,1.618,2.194,11828568,.045],[2.698,.178,1.746,2.308,x.copper,.064],[2.795,.053,1.617,2.158,7620144,.019],[2.824,.043,1.516,2.054,13547680,.012],[2.847,.032,1.486,2.028,10840909,.011]])t.box([s,n,0],[o,r,a],l,u,v.brush);t.box([s,2.244,1.062],[1.262,.427,.018],3356216,.006,v.brush);for(const n of C){t.box([s+n*.648,2.232,1.062],[.021,.491,.033],x.nickel,.006,v.steel);for(let r=0;r<3;r++)t.box([s+n*(.333+.073*r),2.221,1.075],[.022,.23,.011],r===0?13806971:7436155,.003,v.brush);for(let r=0;r<8;r++)t.box([s+n*.769,2.235,r*.222-.769],[.014,.461,.062],5264472,.006,v.steel)}fe(c.scene,e<0?"S":"D",[s,2.229,1.077],.163,.251,[0,0,0],"#e2dbcb",.731),t.link([s-.701,2.532,1.05],[s+.701,2.532,1.05],.009,14269844,v.steel);for(const n of C){t.box([s+n*.56,2.231,1.073],[.016,.378,.008],6645861,.003,v.brush),t.box([s+n*.542,2.231,1.073],[.011,.379,.008],1120035,.002,v.brush);for(let r=0;r<5;r++)t.box([s+n*.266,2.174+r*.025,1.073],[.018,.011,.008],r===2?11645607:5461073)}for(let n=0;n<9;n++)t.box([s-.62+.155*n,2.865,0],[.051,.009,1.806],12354654,.003,v.brush);for(const n of cs)t.halo([e*2.616,n,1.026],1.221,9036799,.244,.562)}t.build()}function ba(c){const t=it(33104),e=97,s=new Kt().copy(new mt(1,1,48,1)),i=[];for(const o of cs)for(let a=0;a<e;a++)i.push(o,t(),t(),t());s.setAttribute("seed",new kt(new Float32Array(i),4)),s.instanceCount=e*3;const n=new Y({uniforms:c.u,depthWrite:!1,transparent:!0,...xt(),vertexShader:rt+`
      attribute vec4 seed;
      varying vec2 q;varying float power,burst,phase;
      void main() {
        float speed=.072+uVoltage*.85+uBurst*.53;
        phase=seed.w;
        float t=fract(seed.y+(.072*uTime+.85*uBiasTime+uKick*.67)*(.48+.3*seed.w));
        float x=mix(-2.84,2.92,t);
        burst=burstAt(t);
        power=(.042+.958*uGate)*(.34+.79*seed.z)*smoothstep(0.,.076,t)*(1.-smoothstep(.91,1.,t));
        vec3 base=vec3(x,seed.x+(seed.z-.5)*.164+.012*sin(8.*t+uTime*4.+seed.w*138.),.991+.017*seed.w);
        if(seed.w<.411) base.y=seed.x+.14,base.z=seed.x==0.?.47+seed.z*.46:seed.z*1.94-.91;
        q=uv;
        float length=(.31+.923*speed)*(.473+seed.w);
        base.x+=(uv.x-.82)*length;
        // Route each filament and its entire tail around the cleave.
        // Avoid a jump in current at the join to the exposed crystal.
        if(seed.x==0.&&seed.w>=.411){
          float bend=1.-smoothstep(.053,.659,abs(base.x));
          float lane=seed.z-.5;
          float bank=sign(lane)*(.063+.063*abs(lane))+.003*cos(seed.w*61.+base.x*17.+uTime*3.1);
          base.y=mix(base.y,bank,bend);
          power*=1.-.786*bend;
        }
        vec4 mv=(uLocalView*partModel())*vec4(base,1.);
        mv.y+=position.y*(.069+.014*seed.w);
        gl_Position=toClip(mv);
      }`,fragmentShader:ht+`
      varying vec2 q; varying float power,burst,phase;
      void main(){
        float y=(q.y-.5)*2.;
        y+=.052*sin(q.x*13.+phase*77.+uTime*4.4);
        float head=gauss((q.x-.82)*64.);
        float tail=pow(sat(q.x/.82),1.731)*(1.-smoothstep(.813,.872,q.x));
        float radius=length(vec2(.115,.514*fwidth(y)));
        float core=gauss(.826*y/radius)*head;
        float drift=.178*(.831-q.x);
        float ribbon=sin(10.*q.x+phase*32.+.218*uTime);
        float hair=gauss((y+drift*ribbon)*1.439/radius);
        float twin=gauss((y-drift*ribbon)*1.7/radius);
        float f=(core*3.75+hair*tail*.749+twin*tail*.391)*(.115/radius)+gauss(y*3.8)*tail*.045;
        float cluster=gauss((fract(q.x*6.7+phase*3.)-.5)*19.)*tail*gauss(y*3.99)*.571;
        vec3 c=mix(vec3(.071,.75,1.411),vec3(3.1,1.3,.069),burst);
        c=mix(c,vec3(1.81,2.25,2.74),.387*head);
        f+=cluster;
        if(uMode==2)c=vec3(.33);
        gl_FragColor=vec4(c*f*power,1.);
      }`}),r=H(c.scene,s,n);r.layers.enable(1),r.frustumCulled=!1,r.renderOrder=5}function va(c){const t=Qs(c.scene);t.name="gateFields";const e=[];for(const n of C)for(const r of cs)for(let o=-4;o<=4;o++){const a=o*.224,u=new Cn(Q(n*1.08,r+.328,a),Q(n*1.582,r+.92,a),Q(n*2.127,r+.66,a),Q(n*2.229,r+.151,a)).getPoints(32);for(let h=0;h<32;h++)e.push(...u[h].toArray(),...u[h+1].toArray())}const s=new st;s.setAttribute("position",new D(e,3));const i=new Es({color:16759605,transparent:!0,opacity:.21,...xt(),depthWrite:!1});t.add(new Ls(s,i));for(const n of cs){const r=H(c.scene,new mt(3.7,1.41),new Y({transparent:!0,...xt(),depthWrite:!1,uniforms:c.u,vertexShader:rt+`
        varying vec2 vUv;
        void main(){
          vUv=uv;
          gl_Position=toClip((uLocalView*partModel())*vec4(position,1.));
        }`,fragmentShader:ht+`
        varying vec2 vUv;
        void main(){
          vec2 p=abs(vUv-.5)*vec2(3.7,1.41);
          float d=length(max(p-vec2(.937,.168),0.))-.085;
          float f=gauss(d*11.)*(.21+.79*smoothstep(.49,.96,p.x));
          float h=gauss((p.y-.31)*9.)*(1.-smoothstep(.8,1.45,p.x));
          float w=smoothstep(.0,.23,d);
          float fringe=cos(d*63.-4.33*uTime);
          float g=gauss((d-.201)*6.9)*smoothstep(.78,1.172,p.x);
          vec3 c=(vec3(.036,.494,.852)*f+vec3(.765,.317,.048)*h)*uGate;
          c+=vec3(.024,.412,.76)*g*w*(.286+.047*fringe)*uGate;
          c*=smoothstep(.121,.236,p.y)+.59*smoothstep(.543,.686,p.x);
          gl_FragColor=vec4(c*(uMode==2?.11:.081),1.);
        }`}),[0,n,1.369]);r.renderOrder=4}}function wa(c){const t=it(5681),e=new Nt(c),s=1254186;for(const[i,n,r,o,a]of[[-2.979,.48,10.16,7.19,1842980],[-2.719,.166,10.37,5.08,4344142],[-2.616,.053,10.32,4.976,9136205],[-2.528,.14,10.163,4.761,1055008],[-2.434,.054,10.11,4.718,10318662],[-2.348,.098,10.064,4.632,s],[-2.209,.23,10.007,4.512,2567477],[-2.085,.042,9.986,4.497,1386545],[-2.046,.041,9.88,4.466,6641220],[-2.017,.036,9.816,4.421,s]])e.box([0,i,0],[r,n,o],a,.016,v.steel);for(const i of C){for(let n=0;n<8;n++){const r=i*(1.79+.358*n);e.box([r,-2.226,2.258],[.081,.186,.015],3687243,.006);for(let o=0;o<2;o++)e.box([r+i*(.103+.069*o),-2.218,2.258],[.029,.134,.016],5393482)}for(let n=0;n<6;n++){const r=1.588+n*.083,o=i*(3.148-n*.17);e.box([o,-1.984,r],[2.796+.407*n,.042,.038],n%3===2?12157783:7435639,.009,v.brush),e.box([o-i*(1.356+.21*n),-1.977,r],[.086,.049,.046],x.nickel,.009),e.link([o+1.268*i,-2.027,r],[o+1.268*i,-1.904,r],.022,x.brass)}for(let n=0;n<8;n++){const r=(2.007+n*.35)*i;for(let o=0;o<4;o++){const a=1.531+o*.156;e.link([r,-2.07,a],[r,-1.964,a],.042,3618362)}}}for(let i=-25;i<=25;i++){const n=i*.191,r=i%6===0?.142:.075,o=3.336+t()*.19,a=i%5===0?8474937:i%4?3422009:5855315;e.box([n,-2.771,o],[r,.118,2.024],a,.018,v.brush),e.box([n,-2.703,2.581],[r+.024,.052,.187],x.iron,.016),e.box([n,-2.674,2.582],[r*.653,.014,.111],x.brass),e.box([n,-2.823,o+.97],[r+.021,.261,.076],8606512,.012,v.brush),e.box([n,-2.686,o+.97],[r*.83,.043,.066],x.nickel,.007),i%6===0&&e.light([n,-2.71,3.477],[.017,.012,1.374],x.amber,.553,.56*i)}e.box([0,-3.201,4.106],[10.15,.568,1.294],2501171,.064,v.steel);for(let i=0;i<4;i++)e.box([0,-3.404+i*.124,4.748],[9.967,.056,.156],i%2?7884860:4409683,.014,v.brush);for(let i=-6;i<=6;i++){const n=i*.835,r=-2.83-.128*Math.sin(i),o=2.86+t()*.93;e.box([n,-2.29,r],[.795,.91,1.76],s,.041);for(let a=-2;a<=2;a++){const l=o-.071*t(),u=n+a*.121;e.box([u,l*.5-1.93,r],[.067,l,.866],a%2?4542305:7829883,.013,v.brush),e.box([u,l-1.946,r],[.078,.123,.914],13081193,.014);for(let h=0;h<3;h++)e.box([u,l-2.227-.521*h,r+.439],[.074,.061,.037],h%2?9541273:11637621,.007,v.brush),e.box([u,l-2.294-.521*h,r+.454],[.043,.034,.024],4543072,.004,v.steel);a%3===1&&e.light([u,l-1.941,r+.458],[.022,.026,.008],9424370,.4,i)}e.box([n,o-1.79,r],[.721,.172,.948],4012084,.025),e.box([n,o-1.639,r],[.57,.164,.743],1910575,.019);for(let a=0;a<3;a++)e.box([n-.229+a*.225,o*.5-1.331,r-.12],[.167,o+.655,.254],a%2?3290680:2633270,.024)}for(const i of C)for(let n=-3;n<=3;n++){const r=5.421*i,o=n*.548,a=1.72+t()*1.62;e.box([r,a*.5-2.259,o],[.42,a,.363],2369585,.033,v.steel);for(let l=0;l<3;l++)e.box([r,a-2.23+.051*l,o],[.438,.032,.435],l===1?7622713:4801596,.011);e.link([r,a-2.113,o],[r,a-.832,o],.126,6052178,v.brush),e.link([r,a-.873,o],[r,a-.712,o],.179,10054479,v.steel)}e.build()}function Ma(){const c=new Ve(4,{fog:792869,mist:.024});return wa(c),ga(c),ya(c),ba(c),va(c),We(c,1652,10,566,.461),c.labels=[[[.714,1.526,1.126],"2 nm GAAFET","High-κ  /  HfO₂"],[[-1.864,.03,.96],"Si nanosheet","3 channels"]],c}const za=[[0,0,0],[0,2,2],[2,0,2],[2,2,0],[1,1,1],[1,3,3],[3,1,3],[3,3,1]];function Sa(c,t=()=>!0){const e=[],s=[],i=new Map;for(let n=Math.floor(c[0][0]/4);n<=Math.floor(c[0][1]/4);n++)for(let r=Math.floor(c[1][0]/4);r<=Math.floor(c[1][1]/4);r++)for(let o=Math.floor(c[2][0]/4);o<=Math.floor(c[2][1]/4);o++)for(const[a,l,u]of za){const h=[4*n+a,4*r+l,4*o+u];!t(h)||h.some((f,d)=>f<c[d][0]||f>c[d][1])||(i.set(h.join(","),e.length),e.push(h))}return e.forEach(([n,r,o],a)=>{if(!(n%2))for(const[l,u,h]of[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]]){const f=i.get([n+l,r+u,o+h].join(","));f!==void 0&&s.push([a,f])}}),{atoms:e,bonds:s}}const ka=new z,Aa=new z(0,1,0);new z(-.43,.52,.83).normalize();const _a=463915;function sr({anchor:c,yaw:t,pitch:e}){const s=new z(Math.cos(e)*Math.sin(t),Math.sin(e),Math.cos(e)*Math.cos(t)),i=new X().lookAt(s,ka,Aa).transpose(),n=new z(...c).applyMatrix4(i).negate();return i.setPosition(n)}var Ta=`// Conservative rasterization bounds the work. Reconstruct the actual
// curved surface and the internal layers in the local crystal frame.
uniform mat4 projectionMatrix;
uniform float uUnit;
varying vec3 ray;
flat varying vec3 center;
flat varying float species,dim,atomId;
float arc(float p,float width,float dp){
  float w=max(width,dp);
  return gauss(p/w)*width/w;
}
void main(){
  vec3 v=-normalize(ray);
  vec3 delta=uEye-center;
  float radius=RADIUS*(1.+.05*abs(species));
  vec3 axis=cross(delta,v);
  float q=radius*radius-dot(axis,axis);
  if(q<=0.)discard;
  vec3 offset=cross(v,axis)+v*sqrt(q);
  vec3 pos=center+offset;
  vec3 N=normalize(offset);
  vec4 mv=uLocalView*vec4(pos,1.);
  vec4 projected=projectionMatrix*vec4(mv.xyz*uUnit,1.);
  gl_FragDepth=clamp(.5+.5*projected.z/projected.w,0.,1.);

  vec3 r=reflect(-v,N),bent=refract(-v,N,.759);
  float mu=sat(dot(N,v)),fres=pow5(1.-mu);
  float dist=length(axis)/radius;
  float px=clamp(.69*fwidth(dist),.001,.67);
  float wave=burstAt(center.x/14.+.5);
  float id=atomId;
  float vibration=sin(dot(center,vec3(.877,.91,1.415))-uTime*3.33+3.*id);
  float temperature=.53+vibration*.31;
  float phase=uTime*.611+6.28*id;
  vec3 tint=vec3(.008,.193,.469),electric=vec3(.154,.669,.937);
  if(species>0.){
    tint=vec3(.983,.242,.014); electric=vec3(1.265,.711,.197);
  }else if(species<0.){
    tint=vec3(.262,.041,.729); electric=vec3(.637,.312,.981);
  }
  tint=mix(tint,vec3(1.,.49,.057),.77*wave);

  // Ray through a low-index outer shell, with a denser valence cloud inside.
  // b is the closest approach after refraction and b^2+h^2 = shellRadius^2.
  float entrance=-dot(bent,N);
  vec3 nearest=N+entrance*bent;
  float b=length(nearest);
  float h=sqrt(max(0.,.643*.643-b*b));
  vec3 front=nearest-h*bent, back=nearest+h*bent;
  vec3 L=normalize(vec3(-.47,.56,.38)-center*.068);
  float lit=sat(dot(L,N)*.61+.42);
  vec3 reflected=environment(uBasis*r,.117);
  vec3 transmitted=environment(uBasis*reflect(bent,N+bent*2.*entrance),.26);
  float angle=atan(nearest.y+1.e-7,nearest.x);
  float twirl=.023*sin(angle*4.+phase*1.82)+.021*sin(12.*front.y+phase);
  float sparkle=noise(front.xz*13.+front.y*15.+phase*.14);
  float g=sin(12.*front.y-4.*front.x+2.5*front.z+phase);
  float arcs=arc(b-.585+twirl,.0087,px)*(.19+.81*sat(.66*g+.32));
  arcs+=arc(b-.477-.047*sin(angle*3.-phase),.005,px)*(.2+.425*sparkle);
  arcs+=arc(b-.371+.044*cos(phase*2.+back.z*9.+angle*2.),.004,px)*sparkle;
  vec3 shell=.036*tint+(.138+.17*lit)*tint*arc(b-.535,.143,px);
  shell+=electric*(.324*arcs+.139*arc(b-.642,.013,px));
  shell*=.35+.96*sparkle;
  vec3 color=vec3(.0009,.003,.007)+shell;
  color+=reflected*(.018+.218*fres);
  color+=transmitted*.012+electric*lit*lit*.043;
  float rim=arc(dist-.966,.020,px)+.34*arc(dist-.913,.0073,px);
  float corona=pow(1.-mu,2.);
  color+=mix(electric,vec3(.98),.223)*(.011+lit*.52)*rim;
  color+=tint*(1.061*corona+.17*gauss((dist-.927)*9.))*lit;
  color+=electric*(.178+.441*lit)*arc(dist-.811-twirl,.008,px)*pow(sat(dot(-N,L)+.51),2.);
  color+=electric*pow(sat(dot(-L,r)),41.)*.769;
  color+=vec3(1.2,1.387,1.51)*pow(sat(dot(r,L)),156.)*(.5+.94*lit);
  // A caustic on the side away from the key reveals the thickness of
  // the outer shell. Inside it, thin drifting electron density ridges
  // pick up the excitation of the local vibrational mode.
  float limb=gauss((dist-.864+.034*g)*15.77);
  float az=sin(3.*angle+1.14*phase-.731*g);
  float ripple=arc(b-.558-.044*az,.0043,px);
  float spot=gauss(dot(r,L)*2.37);
  float grazing=sat(-dot(v,L)+.737-1.11*dot(N,L));
  color+=electric*(.147*limb+.198*ripple)*(.163+.917*grazing);
  color+=vec3(.132,.687,.937)*(.076*rim+.042*fres)*grazing;
  color+=mix(tint,electric,.483)*spot*(.116*arc(b-.27-.041*az,.009,px)+.056*arcs);
  if(abs(species)>.5){
    float harmonic=.5+.5*sin(phase*1.164+angle*2.+3.*b);
    float bands=arc(dist-.942,.019,px)+.401*arc(dist-.801-.042*az,.021,px);
    float ring=arc(b-.417-.096*az,.021,px);
    color+=electric*(.28+harmonic*.642)*bands;
    color+=mix(tint,electric,.47)*ring*(.217+.212*grazing);
    color+=tint*(.109+.117*limb)*(gauss((dist-.941)*6.2)+grazing*.251);
  }
  // Crystalline nucleus within a graded, vibrating electron cloud.
  float coreSize=.086+.009*vibration+.025*abs(species);
  float vCore=b/coreSize;
  vec3 kNormal=normalize(nearest+v*sqrt(max(0.,coreSize*coreSize-b*b))+vec3(.00001));
  vec3 diamond=floor(kNormal*3.+.51)*.33;
  float facet=sat(dot(diamond,L)*.7+.36);
  float crystal=1.-smoothstep(.868-px/coreSize,1.006+px/coreSize,vCore);
  color+=mix(electric,vec3(.966,.976,1.),.32)*crystal*(.223+facet*facet*1.64);
  color+=electric*arc(b-coreSize,.0091,px)*.961;
  color+=tint*gauss(b*3.07)*(.32+.127*temperature+wave);
  color+=electric*gauss(b*8.11)*(.469+.251*vibration+wave);
  color+=vec3(3.501,3.701,3.997)*gauss(vCore*2.33);
  color+=electric*(.18+.14*vibration+.58*max(species,0.))*gauss(vCore*.752);
  float accent=arc(nearest.y-.028*sin(phase+3.*nearest.x),.0026,px);
  color+=electric*accent*.311*gauss(nearest.x*4.32);
  color*=.62+.428*lit+.083*id;
  color*=1.+abs(species)*.264+.421*max(0.,species);
  if(uMode==2)color=vec3(.36+.24*temperature+.279*mu+.16*rim+.169*crystal);
  if(uMode==3)color*=.44;
  if(uMode==4) {
    float grid=lineAA(fract(N.y*6.)-.5,.014)+lineAA(fract(atan(N.z,N.x)*2.54)-.5,.017);
    color=color*.61+electric*.34*grid;
  }
  float deep=max(0.,-mv.z-uFocus-.36);
  // The focused plane remains bright. Foreground and distant lobes share
  // the same falloff as the bonds and glows between them.
  // Distant sites tend to the same radiance as empty space. Extinction
  // includes the optical path to the lens as well as the crystal depth.
  float path=max(-mv.z*uUnit-34.,0.);
  color=mix(uFog,color,dim*exp2(-.19*deep-.0042*path*path));
  gl_FragColor=vec4(color,1.);
}
`;const te=1.139,ir=sr(Hn[4]).invert().multiply(sr(Hn[5])),Ca=Q(0,0,1).transformDirection(ir.clone().invert()).toArray().join(","),Zi=rt+`
vec3 shiftSite(vec3 p){
  if(dot(p,p)<.01)return vec3(0.);
  vec3 phase=p*1.68+p.yzx*.81;
  float speed=uMode==2?1.62:1.;
  float energy=(uMode==2?.109:.021)+uBurst*.037;
  float t=uTime*speed;
  return (sin(phase+vec3(t*4.1,-t*3.7,t*5.9))+
      .43*cos(p.zxy*3.2-t*4.2))*energy;
}
float visibility(vec3 p){
  float z=dot(p,vec3(${Ca}));
  float front=smoothstep(1.36,4.16,z);
  return .021+.979*exp(-.115*min(200.,z*z))*(1.-.64*front);
}
`;function Fa(c){return new Y({uniforms:c.u,vertexShader:Zi+`
      attribute vec3 site;
      attribute float dopant;
      varying vec3 ray;
      flat varying vec3 center;
      flat varying float species,dim,atomId;
      void main(){
        // Phonons displace the site, but its internal phase is immutable.
        atomId=hash(floor(site.xy*13.+site.z*27.2));
        center=site+shiftSite(site);
        species=dopant;
        dim=visibility(site);
        ray=center+position-uEye;
        gl_Position=toClip(uLocalView*vec4(center+position,1.));
      }`,fragmentShader:ht+Ut+we+`
#define RADIUS ${he}
`+Ta})}function Ba(c){return new Y({uniforms:c.u,transparent:!0,depthWrite:!1,...xt(!0),vertexShader:Zi+`
      attribute vec3 from,to;
      varying vec3 ray;
      flat varying vec3 a,d;
      flat varying float l,atten,originBond;
      void main(){
        a=from+shiftSite(from);
        vec3 b=to+shiftSite(to);
        d=normalize(b-a);
        originBond=0.;
        if(dot(from,from)<.01){a+=.372*d;originBond=1.;}
        if(dot(to,to)<.01){b-=.372*d;originBond=-1.;}
        l=length(b-a);
        atten=sqrt(visibility(from)*visibility(to));
        vec3 right=normalize(cross(d,vec3(0,1,0))), axis=cross(right,d);
        vec3 pos=mix(a,b,position.y+.5)+(position.x*right+position.z*axis)*.254;
        ray=pos-uEye;
        gl_Position=toClip(uLocalView*vec4(pos,1.));
      }`,fragmentShader:ht+we+`
      uniform mat4 projectionMatrix;
      uniform float uUnit;
      varying vec3 ray;
      flat varying vec3 a,d;
      flat varying float l,atten,originBond;
      void main(){
        vec3 v=normalize(ray),start=a-uEye;
        float b=dot(v,d);
        float k=max(.00001,1.-b*b);
        float nearest=(b*dot(v,start)-dot(d,start))/k;
        float s=clamp(nearest,0.,l);
        vec3 pos=a+s*d;
        vec3 rel=pos-uEye;
        vec3 offset=rel-dot(rel,v)*v;
        float dist=length(offset);
        // Depth-test the actual neck projected onto this ray. The
        // tessellated bounds must never occlude an adjacent site.
        vec4 mv=uLocalView*vec4(pos-offset,1.);
        vec4 clip=projectionMatrix*vec4(mv.xyz*uUnit,1.);
        gl_FragDepth=clamp(.5+.5*clip.z/clip.w,0.,1.);
        float localDepth=-mv.z;
        float deep=max(0.,localDepth-uFocus-.39);
        float softness=clamp(abs(1.-uFocus/max(localDepth,.01)),0.,1.);
        float norm=(s+max(0.,originBond)*.372)/(l+abs(originBond)*.372);
        float neck=pow(abs(norm-.5)*2.,2.1);
        float r=min(.0177+.219*neck,.091);
        float pixel=.374*localDepth/uSize.y;
        float scatter=min(.049,.086*max(0.,softness-.072))+pixel;
        float w=r+scatter;
        float energy=r/w;
        float pulse=burstAt(pos.x/14.+.5);
        float phase=dot(a,vec3(.757,2.67,1.419))+uTime*2.61;
        vec3 tangent=normalize(cross(d,v)+vec3(.00001));
        float side=dot(tangent,offset);
        float ribbonA=gauss((side-w*.978*sin(norm*14.719+phase))/(.0057+scatter));
        float ribbonB=gauss((side+w*.786*cos(norm*15.113+phase))/(.0076+scatter));
        float density=gauss(dist/w),halo=gauss(dist/(1.95*w));
        vec3 c=vec3(.01,.117,.249)*(density*.563+halo*.162);
        c+=vec3(.092,.643,.985)*halo*(.272*ribbonA+.147*ribbonB+.119*neck);
        c+=vec3(.661,.923,.974)*gauss(dist/(.0059+scatter))*.242;
        c+=vec3(.25,.77,1.)*density*(.37+1.3*neck)*gauss(11.*(norm-.37-.119*sin(phase)));
        c+=vec3(1.473,.511,.031)*pulse*(density+.076*halo);
        if(uMode==2)c=vec3(.222*density+.151*halo);
        if(uMode==3)c*=.32;
        if(uMode==4)c=vec3(.047,.392,.571)*density;
        float ends=smoothstep(.0,.186,nearest)*(1.-smoothstep(l-.186,l,nearest));
        float alongView=smoothstep(.0,.14,k);
        float fall=atten*exp2(-.19*deep)*(1.-.74*softness);
        float mask=ends*(1.-smoothstep(.149,.235,dist));
        // The inner field occupies a finite ball. Soften the far end
        // of a density bridge *in space* over one neck radius before it
        // reaches the back wall of that ball. A hard depth intersection
        // would leave a crescent visible from within the shell.
        if(abs(originBond)>.5){
          vec3 hit=pos-offset;
          const float boundary=${he};
          float back=smoothstep(-.042,.042,dot(hit,v));
          mask*=1.-back*(1.-smoothstep(boundary+.002,boundary+.127,length(hit)));
        }
        vec3 result=c*energy*mask*fall*alongView;
        float inFocus=1.-smoothstep(.163,.428,softness);
        gl_FragColor=vec4(result,smoothstep(.006,.089,luma(result))*inFocus);
      }`})}function Pa(c){const t=new Y({uniforms:c.u,transparent:!0,...xt(),depthWrite:!1,vertexShader:rt+`
      varying vec3 p;
      void main(){
        p=position;
        gl_Position=toClip(uLocalView*vec4(p,1.));
      }`,fragmentShader:ht+Ut+we+`
      varying vec3 p;
      void main(){
        vec3 n=normalize(p),v=normalize(uEye-p);
        vec3 eye=normalize(uEye);
        vec3 r=reflect(-eye,n);
        // Reflections of the distant lighting cards and the standing
        // bands belong to the curved valence surface. A ray angle at the
        // eye would keep a bright band in frame right up to near clipping.
        float d=length(cross(eye,n));
        float mu=sat(dot(n,v));
        float rim=pow(1.-mu,2.)*d*d;
        float wave=burstAt(.5);
        vec3 tone=mix(vec3(.107,.593,.936),vec3(1.,.438,.071),wave);
        // Fresnel ripples are concentric about the optical axis.
        // The local z pole is visible on this tilted crystal, so using
        // its longitude would create a pinwheel away from the center.
        vec3 right=tangentOf(eye);
        float phi=atan(dot(n,cross(eye,right)),dot(n,right)+.00001);
        float ripple=sin(7.*phi-uTime*1.24)*.009;
        float caustic=gauss((d-.951+ripple)*71.)*.651+gauss((d-.893-ripple)*124.)*.287;
        float light=pow(sat(dot(r,normalize(vec3(-.59,.75,.25)))),132.);
        vec3 c=tone*(rim*1.21+caustic)*(.68+.39*n.y+.16*sin(4.*n.x-1.71*uTime));
        c+=tone*gauss((d-.71-.08*sin(4.*phi+uTime*1.7))*27.)*.092;
        // Transmission through the center is clear. Glints live on
        // the valence surface and travel with the phonon phase.
        float stripe=gauss((d-.626-.061*cos(3.*phi-uTime*1.27))*42.);
        float side=sat(.49+.51*sin(2.*phi-uTime*1.49));
        c+=tone*(stripe*.106+gauss((d-.726)*8.)*.084)*(.23+.82*side);
        c+=environment(r,.21)*(.19*rim)+vec3(1.24,1.68,2.5)*light;
        if(uMode==4)c+=tone*.22*d*d*lineAA(fract(n.y*6.)-.5,.014);
        if(uMode==2)c=vec3(rim+.174*caustic);
        gl_FragColor=vec4(c,1.);
      }`}),e=H(c.scene,new qe(he,160,112),t);e.name="valenceShell",e.renderOrder=8}function Ea(c){const t=new Tt().setFromMatrix4(ir),e=Q(),{atoms:s,bonds:i}=Sa([[-51,51],[-18,18],[-52,41]],g=>{if(e.set(...g).multiplyScalar(te).applyMatrix3(t),Math.abs(e.x)>47.45||Math.abs(e.y)>11.23||e.z<-21.8||e.z>3.92)return!1;const y=Math.max(0,Math.abs(e.y)-.95),M=Math.max(0,e.z+6.7);return Math.hypot(y,M)>11.7-he-.181?!1:g[2]<=1||Math.hypot(e.x,e.y)>6.8}),n=it(3392),r=s.map(g=>g.map(y=>y*te)),o=s.map(([g,y,M])=>g===0&&y===0&&M===0?0:g===-3&&y===1&&M===1?1:g===3&&y===-1&&M===1?-1:n()>.974?n()>.5?1:-1:0),a=r.findIndex(([g,y,M])=>!g&&!y&&!M),l=r.filter((g,y)=>y!==a),u=o.filter((g,y)=>y!==a),h=new Kt().copy(new be);h.setAttribute("site",new kt(new Float32Array(l.flat()),3)),h.setAttribute("dopant",new kt(new Float32Array(u),1)),h.instanceCount=l.length,H(c.scene,h,Fa(c)).frustumCulled=!1;const f=new Kt().copy(new Ne(1,1,1,9,1,!1));for(const[g,y]of["from","to"].entries())f.setAttribute(y,new kt(new Float32Array(i.flatMap(M=>r[M[g]])),3));f.instanceCount=i.length,H(c.scene,f,Ba(c)).frustumCulled=!1;const d=new Kt().copy(new mt(2.6,2.6));d.setAttribute("site",h.attributes.site),d.setAttribute("dopant",h.attributes.dopant),d.instanceCount=l.length;const p=new Y({transparent:!0,depthWrite:!1,...xt(),uniforms:c.u,vertexShader:Zi+`
      attribute vec3 site;
      attribute float dopant;
      varying vec2 q;
      varying vec3 col;
      varying float scatter;
      void main(){
        vec4 p=(uLocalView*partModel())*vec4(site+shiftSite(site),1);
        vec3 tint=dopant==0.?vec3(.037,.354,.726):(dopant>0.?vec3(1.,.436,.036):vec3(.518,.084,1.));
        col=tint*visibility(site)*(.097+.133*abs(dopant)+burstAt(site.x/14.+.5)*.14);
        // Average light from the core across its outer shell when the
        // narrow peak is much smaller than one sensor sample.
        float cone=-2.*p.z/(projectionMatrix[1][1]*uSize.y);
        scatter=cone*cone/(cone*cone+.054)*visibility(site)*(.05+.486*uGate);
        q=position.xy/.453;
        p.xy+=position.xy;
        gl_Position=toClip(p);
      }`,fragmentShader:`
      varying vec2 q;varying vec3 col;
      varying float scatter;
      void main(){
        float r=length(q);
        vec3 c=col*exp2(-4.72*abs(r-1.));
        c+=vec3(.096,.526,1.)*exp2(-.672*r*r)*scatter;
        gl_FragColor=vec4(c,1.);
      }`}),m=H(c.scene,d,p);m.frustumCulled=!1,c.atoms=s.length,c.bonds=i.length}function Ra(c){const t=[],e=it(304810);for(let r=0;r<31;r++){const o=r<5?1.64+e()*.231:e()*5.32-4.27;t.push(e(),(e()-.5)*7.55,o,e())}const s=new Kt().copy(new mt(1,1,72,1));s.setAttribute("seed",new kt(new Float32Array(t),4)),s.instanceCount=t.length/4;const i=new Y({uniforms:c.u,transparent:!0,...xt(!0),depthWrite:!1,side:2,vertexShader:rt+`
      attribute vec4 seed;
      varying vec2 tex;
      varying vec3 tint;
      varying float pulse,blur,phase,packet;
      void main(){
        tex=uv;
        float t=fract(seed.x+(.088*uTime+.321*uBiasTime+.26*uKick)*(.619+.621*seed.w));
        float span=2.08+uVoltage*1.97+.55*uBurst;
        float x=(t-.5)*19.+(uv.x-.851)*span;
        phase=seed.x*62.;
        packet=seed.w;
        float eventX=sin(seed.x*644.)*3.55;
        float scatter=.51*(smoothstep(eventX-.36,eventX+.52,x)-.5);
        float y=seed.y+.224*sin(x*1.48+phase)+.174*cos(x*1.349+seed.w*17.)+scatter;
        float z=seed.z+.14*cos(.88*x+phase);
        float avoid=gauss((x+.329*z)*.84)*gauss(z*.31);
        y+=sign(seed.y+.02)*.91*avoid;
        vec4 p=(uLocalView*partModel())*vec4(x,y,z,1.);
        blur=smoothstep(.094,.558,abs(1.-uFocus/max(.2,-p.z)));
        p.y+=position.y*(.453+.182*seed.w)*(.85+.67*blur);
        pulse=burstAt(x/17.+.5);
        tint=mix(vec3(.163,.841,1.196),vec3(1.63,.672,.124),step(.34,seed.w));
        tint*=smoothstep(-5.8,1.53,z)*(.52+.63*uVoltage+pulse*1.4);
        tint*=smoothstep(.014,.091,t)*(1.-smoothstep(.939,.997,t));
        gl_Position=toClip(p);
      }`,fragmentShader:ht+`
      varying vec2 tex;
      varying vec3 tint;
      varying float pulse,blur,phase,packet;
      void main(){
        float x=tex.x-.851;
        float dy=(tex.y-.5)*2.;
        float focus=1./(1.+2.33*blur+smoothstep(.049,.201,fwidth(dy)));
        float head=gauss(x*42.)*gauss(dy*5.38);
        float comet=pow(sat(tex.x/.851),2.16)*(1.-smoothstep(.844,.888,tex.x));
        float tail=gauss(dy*31.*focus)*1.726*focus+gauss(dy*5.24)*.083;
        float ion=0.;
        for(int k=0;k<4;k++){
          float j=float(k)+1.;
          float y=dy-.653*x*sin(phase+j*11.+x*(28.+j*3.)+uTime*2.);
          float veins=gauss(41.*y*focus);
          ion+=veins*(.257+.091*sin(75.*x+phase+11.*j))*focus;
        }
        vec2 point=vec2(x*55.+uTime*.84,dy*5.57)+vec2(phase,packet*423.);
        point.y+=sin(18.*x+phase)*.48;
        float id=hash(floor(point));
        vec2 jitter=vec2(hash(floor(point)+1.),hash(floor(point)-1.));
        vec2 center=fract(point)-mix(vec2(.25),vec2(.75),jitter);
        float spark=gauss(length(center*vec2(8.,6.)))*smoothstep(.78,.964,id);
        spark*=gauss(dy*(1.37+1.27*comet));
        vec3 c=tint*(comet*(tail+ion+spark*6.3)+head*1.624);
        c+=mix(tint,vec3(1.3),.41)*gauss(x*71.)*gauss(dy*11.)*5.93;
        c+=tint*gauss(x*11.)*gauss(dy*2.68)*.261;
        c+=tint*gauss(dy*25.)*gauss(x*8.)*(.387+1.9*pulse);
        if(uMode==2) c=vec3(.59*head+.36*comet*gauss(dy*12.));
        if(uMode==3) {
          float chevron=gauss((abs(dy)+x*9.)*10.)*smoothstep(-.11,-.08,x);
          c+=tint*chevron;
        }
        float feather=(1.-smoothstep(.833,1.,tex.x))*(1.-smoothstep(.54,.99,abs(dy)));
        vec3 result=c*(1.-blur*.71)*feather;
        gl_FragColor=vec4(result,smoothstep(.003,.068,luma(result))*(1.-.83*blur));
      }`}),n=H(c.scene,s,i);n.layers.enable(1),n.frustumCulled=!1,n.renderOrder=5}function Ia(c){const t=Qs(c.scene);t.name="cell";const e=new jr(new be(te*4,te*4,te*4)),s=new vo({color:9361919,dashSize:.096,gapSize:.074,transparent:!0,opacity:.48});for(const a of[-2,2])for(const l of[-2,2]){const u=e.clone().translate(a*te,l*te,-te*2),h=u.attributes.position;for(let d=0;d<h.count;d++){if(Q().fromBufferAttribute(h,d).lengthSq()>.001)continue;const p=Q().fromBufferAttribute(h,d^1).setLength(he);h.setXYZ(d,p.x,p.y,p.z)}const f=new Ls(u,s);f.computeLineDistances(),t.add(f)}const i=[],n=[Q(1,1,1),Q(1,-1,-1),Q(-1,1,-1),Q(-1,-1,1)];for(let a=0;a<4;a++)for(let l=0;l<a;l++)i.push(...n[a].toArray(),...n[l].toArray());const r=new st;r.setAttribute("position",new D(i,3));const o=new Ls(r,new Es({color:6619117,transparent:!0,opacity:.54}));o.scale.setScalar(te),t.add(o)}function Na(){const c=new Ve(5,{mist:.038,fog:_a});return Pa(c),Ea(c),Ra(c),Ia(c),We(c,2760,11,347,.53),c.labels=[[[1.139,1.139,1.139],"Diamond cubic","a = 5.43 Å"],[[-1.139,-1.139,1.139],"Silicon","Eɡ = 1.12 eV"]],c}function Oa(c,t){const e=[],s=it(8425);for(let o=0;o<78;o++)e.push(o/78,s(),s());const i=new Kt().copy(new mt(1,1,2048,1));i.setAttribute("seed",new kt(new Float32Array(e),3)),i.instanceCount=e.length/3;const n=new Y({uniforms:t,side:2,depthWrite:!1,transparent:!0,...xt(),vertexShader:rt+`
      attribute vec3 seed;
      uniform float kappaL;
      varying vec3 c;
      varying float height;
      // Match both the phase and the envelope at the dielectric faces.
      // The exponentially attenuated solution in the gap is real.
      vec3 sampleWave(float x, float phase, float t){
        float a0=x-1.14,span=x-1.83;
        float k=6.9+.58*uVoltage;
        float amp=exp(-clamp(a0/.69,0.,1.)*kappaL);
        float env=.24+.76*gauss((fract((a0-t)/7.48+.5)-.5)*5.25);
        float radius=.021+.606*amp;
        float a=phase+1.411-1.6*t;
        if(a0<0.){
          float spread=smoothstep(0.,.342,-a0);
          float wave=(.393+.261*cos(2.*a0*k+.67))*(.63+.47*env);
          radius=mix(radius,wave,spread);
          float knot=.068*sin(2.75*x-.79*t+phase);
          a+=1.23*a0+spread*(.18*sin(a0*k-.6*t)+knot);
        }else if(span>0.){
          float spread=smoothstep(0.,1.34,span);
          float outAmp=pow(amp,.256);
          radius+=outAmp*(1.04+.58*env+.31*cos(3.7*span-t))*spread;
          a+=span*2.38+spread*.22*sin(span*4.773-t+phase);
        }
        radius*=.44+.68*seed.y;
        return vec3(radius*sin(a),radius*cos(a),env);
      }
      void main(){
        float x=position.x*22.,phase=seed.x*6.283185;
        float t=uTime*.93+1.84*uBiasTime+uKick*1.65;
        float amp=exp(-clamp((x-1.14)/.69,0.,1.)*kappaL);
        vec3 sampleAt=sampleWave(x,phase,t);
        vec4 p=uLocalView*vec4(x,sampleAt.xy,1.);
        vec2 gradient=sampleWave(x+.006,phase,t).xy-sampleWave(x-.006,phase,t).xy;
        vec3 dv=mat3(uLocalView)*vec3(.012,gradient);
        vec2 tangent=dv.xy-p.xy*(dv.z/min(p.z,-.001));
        vec2 normal=normalize(vec2(-tangent.y,tangent.x)+.0000001);
        float width=.012*(.531+seed.z);
        float support=max(width,.00129*(-p.z)*(720./uSize.y));
        p.xy+=normal*position.y*support;
        height=uv.y*2.-1.;
        float highlight=pow(sat(.5+.5*sin(phase-1.3*t+x*1.216)),11.);
        c=mix(vec3(.059,.646,1.318),vec3(.269,.187,1.12),seed.y);
        c=mix(c,vec3(1.483,.632,.082),smoothstep(.967,1.181,x));
        c=mix(c,vec3(.026,1.163,1.372),smoothstep(1.595,2.314,x));
        c*=.077+highlight*.286+seed.z*.063+burstAt(x/16.+.5)*.34;
        float gain=mix(amp,1.237*pow(amp,.317),smoothstep(1.83,2.507,x));
        c*=gain*(.513+.473*sampleAt.z);
        if(uMode==2)c=vec3(.056);
        c*=width/support*(1.-smoothstep(8.66,10.96,abs(x)));
        gl_Position=toClip(p);
      }`,fragmentShader:`
      varying vec3 c; varying float height;
      void main(){gl_FragColor=vec4(c*exp2(-3.43*height*height),1.);}
    `}),r=H(c.scene,i,n);r.frustumCulled=!1,r.layers.enable(1),r.renderOrder=3}function La(c,t){const e=[],s=[];for(let o=0;o<4;o++)for(let a=0;a<34;a++){let f=function(m,g,y){for(let M=0;M<42;M++){const b=(m+g)/2;h(b)<l===y?m=b:g=b}return(m+g)/2};const l=.199+.43*a/33,u=(a-16)*.03,h=m=>m*m*Math.exp(2-2*m)*Math.cos(u)**2,d=f(0,1,!0),p=f(1,6,!1);for(const m of[-1,1]){let g;for(let y=0;y<=144;y++){const M=d+(p-d)*(.5-.5*Math.cos(y*Math.PI/144)),b=Math.min(1,l/h(M)),w=(o*.5+.25)*Math.PI+m*.5*Math.acos(b),S=[M*Math.cos(w)*Math.cos(u),M*Math.sin(w)*Math.cos(u),M*Math.sin(u)];if(g){e.push(...g,...S);const k=a%8===0?.216:.052;s.push(k,k)}g=S}}}const i=new st;i.setAttribute("position",new D(e,3)),i.setAttribute("strength",new D(s,1));const n=new Y({uniforms:t,depthWrite:!1,transparent:!0,...xt(),vertexShader:rt+`
      attribute float strength;
      uniform mat3 orbitalFrame;
      uniform vec4 orbitalShape;
      varying vec3 c;
      void main(){
        vec3 p=transpose(orbitalFrame)*position*orbitalShape.w+orbitalShape.xyz;
        c=position.x*position.y<0.?vec3(.62,.104,1.37):vec3(.046,.86,1.44);
        c*=min(1.,.012*uSize.y/uFocus)*strength*(.47+.37*cos(length(position)*6.74+position.z*13.-uTime*1.61));
        if(uMode==4)c*=2.85;
        gl_Position=toClip(uLocalView*vec4(p,1.));
      }`,fragmentShader:"varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}"}),r=new Ls(i,n);r.frustumCulled=!1,r.renderOrder=2,c.scene.add(r)}function qa(c,t){const e=new Kt().copy(new mt(1,1,512,1)),s=[],i=it(85221);for(let o=0;o<6;o++)for(let a=0;a<19;a++)s.push(o,a/18-.5,i(),i());e.setAttribute("seed",new kt(new Float32Array(s),4)),e.instanceCount=s.length/4;const n=new Y({uniforms:t,transparent:!0,...xt(),depthWrite:!1,side:2,vertexShader:rt+`
      attribute vec4 seed;
      varying vec3 tint;
      varying float v;
      void main(){
        float a=6.283185*uv.x;
        float orbit=seed.x;
        float d=seed.y;
        float m=mod(orbit,2.);
        float speed=(.41+seed.z*.032)*(2.*m-1.);
        float t=uTime*speed+uBiasTime*.085;
        float phase=a+t+3.14*seed.w;
        float twist=sin(3.*a+t*.31+d*2.);
        float r=16.61+orbit*5.89+d*1.54+twist*(.47+seed.w);
        float l=orbit*.967+.37+sin(a+d*.9)*.128;
        float tilt=.49+.082*m+.108*sin(orbit*2.74+.333*t);
        float y=tilt*sin(a)+.063*twist;
        vec2 xy=mat2(cos(l),sin(l),-sin(l),cos(l))*vec2(cos(a),y);
        vec3 pos=r*vec3(xy,sin(a)*sqrt(1.-tilt*tilt)+.048*d);
        vec4 p=uLocalView*vec4(pos,1.);
        vec2 slope=mat2(cos(l),sin(l),-sin(l),cos(l))*vec2(
            -sin(a),tilt*cos(a)+.189*cos(3.*a+t*.31+d*2.));
        slope+=vec2(-xy.y,xy.x)*(.128*cos(a+d*.9));
        vec3 dv=mat3(uLocalView)*vec3(slope,cos(a)*sqrt(1.-tilt*tilt));
        vec2 dir=normalize(dv.xy-p.xy*(dv.z/min(p.z,-.001))+.0000001);
        float width=.109+.136*seed.w;
        float support=max(width,.00168*(-p.z)*(720./uSize.y));
        p.xy+=vec2(-dir.y,dir.x)*position.y*support;
        float packet=pow(sat(.5+.5*cos(phase)),51.);
        float wave=pow(sat(.5+.5*cos(3.*a+t*.7+orbit)),3.);
        tint=mix(vec3(.027,.592,1.58),vec3(.641,.052,1.45),m);
        // The rear of a strand is seen through the cloud. It should not
        // compete with the field inside the barrier when seen edge-on.
        tint*=.214*(.27+.86*wave)*(1.+4.07*packet)*(.38+seed.z)*width/support;
        tint*=.094+.906*smoothstep(-.23,.26,sin(a));
        tint*=smoothstep(3.,11.,-p.z);
        v=position.y*2.;
        gl_Position=toClip(p);
      }`,fragmentShader:`
      varying vec3 tint;
      varying float v;
      void main(){ gl_FragColor=vec4(tint*exp2(-4.*v*v),1.); }`}),r=H(c.scene,e,n);r.frustumCulled=!1,r.layers.enable(1),r.renderOrder=2}var Da=`// Local atomic illustration coordinates. Ray steps below are in this
// frame. The two oxide faces and the field amplitudes use one potential.
varying vec3 ray;
uniform sampler3D vapor;
uniform float kappaL;
uniform mat3 orbitalFrame;
uniform vec4 orbitalShape;
const float entrance=1.14, width=.69, exitX=entrance+width;
const vec3 violet=vec3(.467,.024,1.179);
const vec3 aqua=vec3(.011,.758,.973);
const vec3 amber=vec3(1.39,.409,.035);
const vec3 gold=vec3(1.19,.67,.184);
const vec3 indigo=vec3(.044,.039,.451);
const float tau=6.28318530718;
float square(float x){return x*x;}

float fieldNoise(vec3 p) {
  vec3 a=p+uTime*vec3(.021,-.071,.069);
  float n=texture(vapor,a*.082).r*.681;
  n+=texture(vapor,a.zxy*.226).r*.319;
  return n;
}
float packet(float x, float t){
  float dx=fract((x-t)/7.48+.5)-.5;
  return .24+.76*gauss(dx*5.25);
}
// Gaussian reconstruction of an isodensity contour. Broaden the cross
// section with its projected ray interval, conserving integrated energy.
float contour(float offset,float w,float dz){
  float f=sqrt(dz*dz+w*w);
  return gauss(offset/f)*w/f;
}

// A real hydrogenic 3d_xy illustration. Hue follows sign, while emissivity
// and extinction both use the square of the wave function. Project the
// analytic gradient onto the ray to resolve the glancing, nearly tangent
// light around each lobe without introducing a triangulated iso-surface.
vec4 orbital(vec3 q,vec3 eyeDir,float stepSize) {
  float r=length(q);
  float radial=exp(2.-2.*r);
  float psi=2.*q.x*q.y*radial;
  float density=psi*psi;
  vec3 grad=2.*(vec3(q.y,q.x,0.)*radial-psi*q/max(.0001,r));
  float approach=abs(dot(grad,eyeDir));
  float change=approach*abs(psi)*stepSize*.887;
  float tangent=gauss(approach*1.67);
  float n=fieldNoise(q);
  float phi=atan(q.y,q.x+.00001);
  float faraday=q.z*.916+sin(phi*4.+r*4.1+uTime*.171)*.186;
  float envelope=gauss((density-.337)*2.3);
  float folds=sin(1.398*faraday+phi*2.+uTime*.41+5.*n);
  float curl=cos(9.6*density+q.z*2.38+phi*2.+uTime*.72);
  float fiberPhase=76.*density+5.7*faraday+1.51*folds+.98*curl-uTime*1.016;
  float grain=.5+.5*cos(fiberPhase);
  float threads=pow(sat(grain),12.)*(.24+.736*tangent);
  float phaseRipple=cos(53.7*r+4.*sin(4.*phi+.704*q.z+uTime*.597)+5.*n-1.215*uTime);
  float sheen=square(.5+.5*phaseRipple);
  float iso=contour(density-.382,.011,change)+
            contour(density-.391,.0033,change)*.8;
  float fine=.316*contour(density-.124,.0061,change)+
             .448*contour(density-.714,.011,change)+
             .235*contour(density-.257,.004,change);
  float front=.42+.58*sat(.5-dot(eyeDir,q)*.36);
  float occlusion=(.16+.894*n*n+1.56*n*n*n);
  float spark=square(sat(.5+.5*folds));
  float glow=(.64+1.47*spark)*tangent;
  vec3 tint=psi<0.?violet:aqua;
  vec3 rim=psi<0.?vec3(1.315,.18,1.051):vec3(.171,1.05,1.12);
  vec3 middle=psi<0.?vec3(.189,.027,.834):vec3(.006,.216,.84);
  vec3 body=mix(middle,tint,sat(.373+.398*curl+.579*density));
  vec3 emission=body*density*(.096+.162*sheen+.148*density+.351*threads);
  emission+=middle*envelope*(.021+.236*threads)*smoothstep(.024,.141,density);
  emission+=tint*(fine+.289*iso)*(.465+.59*tangent);
  emission+=rim*(iso+.75*fine)*(.215+.814*glow);
  emission+=rim*density*density*spark*(.105+.647*threads);
  float phase=8.*phi-r*19.851+q.z*3.4+uTime*.89;
  float silk=pow(sat(.5+.5*cos(phase+3.71*n+.89*folds)),15.);
  emission+=tint*silk*(.138+.27*spark)*tangent*envelope*smoothstep(.044,.264,density);
  emission+=vec3(.764,.848,.954)*pow(sat(density),6.)*tangent*.377;
  emission*=occlusion*front;
  float nucleus=gauss(r*8.25);
  emission+=vec3(.422,.165,.541)*gauss(r*4.91);
  emission+=vec3(2.463,.908,.171)*nucleus*3.62;
  emission+=vec3(8.14,5.19,2.845)*gauss(r*19.)*13.;
  return vec4(emission*(1.+uBurst*.426),density*(.315+.256*n)+nucleus*.174);
}

// Incident and reflected amplitudes interfere on the left. Inside the
// dielectric, |psi| decays as exp(-kappa*x). The transmitted |psi|^2 is
// T=exp(-2*kappa*L). We apply a separate power-law gain to its display.
vec3 transport(vec3 p){
  float x=p.x-entrance;
  float r=length(p.yz);
  float u=sat(x/width);
  float t=uTime*.93+1.84*uBiasTime+uKick*1.65;
  float burst=burstAt(p.x*.074+.486);
  float k=6.9+uVoltage*.58;
  float angle=atan(p.y,p.z+.00001);
  float phi=k*x-t*3.;
  float inc=packet(x,t),ref=packet(-x,t);
  float transmission=exp(-2.*kappaL);
  float reflection=sqrt(1.-transmission)*ref;
  float probability=max(.0,inc*inc+reflection*reflection+2.*inc*reflection*cos(2.*k*x+.67));
  float amp=exp(-u*kappaL);
  float envelope=inc*(.52+.48*square(cos(.68*x-1.23*t)));
  float displayGain=pow(transmission,.186)*1.432;
  float strength=.063+.218*probability;
  float spread=(.42+.259*inc)*(.857+.143*cos(x*.883));
  float rings=pow(sat(.5+.5*cos(2.*k*x+.67)),7.);
  float remote=smoothstep(exitX,exitX+.71,p.x);
  float carrier=square(.5+.5*cos(8.*angle+2.*phi));
  if(x>=0. && x<width){
    float neck=.049+.472*amp;
    float evanescent=gauss(r/neck*2.397);
    float decay=gauss((r/neck-.758)*9.);
    vec3 c=amber*(2.16*evanescent+decay*(.416+.647*carrier));
    c+=vec3(1.51,.796,.298)*gauss(r*31.)*11.2;
    return c*amp*(.79+.527*inc+2.34*burst);
  } else if(x>=width){
    strength=displayGain*(.264+.857*envelope);
    spread=(.38+(.248+.196*uVoltage)*inc)*smoothstep(-.038,1.093,x-width)+.072;
    rings=pow(sat(.5+.5*cos(2.17*k*(x-width)-t*4.6)),5.);
  }
  float lateral=r/(spread+.0001);
  float beam=gauss(lateral*3.86);
  float shell=gauss((lateral-.883)*19.);
  float streak=gauss(r*31.);
  float fringe=gauss((lateral-.549)*15.)*.837+gauss((lateral-1.101)*18.)*.439;
  float threads=pow(sat(.5+.5*sin(16.*angle+phi*.77+1.7*sin(phi*.32))),5.);
  vec3 flow=mix(vec3(.124,.261,1.23),vec3(.053,.842,1.146),.5+.5*cos(phi));
  flow=mix(flow,vec3(.043,.929,1.047),remote*.755);
  flow=mix(flow,gold,smoothstep(-.166,.0,x)*(1.-remote));
  vec3 c=flow*(beam*.471+(shell+fringe)*(.306+threads*.847)+rings*(shell*1.28+fringe*1.8+gauss(lateral)*.389));
  c+=vec3(.682,1.282,1.775)*streak*2.213;
  if(x>=width){
    // The outgoing guide expands out of a narrow, much dimmer waist.
    // Keep a bright, thin line of phase maxima within the broad packet.
    float recover=(1.-gauss((x-width)*9.))*gauss((x-width)*.413);
    float group=pow(sat(.5+.5*cos(2.17*k*(x-width)-t*4.6)),11.);
    vec3 edge=mix(vec3(.987,.773,.321),vec3(.118,1.123,1.192),remote);
    c+=edge*recover*((shell+.63*fringe)*(.47+2.18*group)+streak*3.21);
    c+=vec3(.145,.647,.973)*gauss((lateral-.429)*8.)*(.153+1.31*group);
  }
  c*=strength*(.72+burst*1.283+uBurst*.174);
  c=mix(c,amber*luma(c)*2.22,burst*.44);
  c+=vec3(.21,.54,1.)*beam*burst*.45;
  return c;
}

// Each boundary is the analytic intersection of a viewing ray with a
// planar interface, independent of the volume sampling interval. Two nearly
// coincident membrane reflections surround the decaying field in the slab.
vec3 membrane(vec3 ro,vec3 rd,float side) {
  float slope=abs(rd.x);
  if(slope<.0001)return vec3(0.);
  float t=(entrance+width*side-ro.x)/rd.x;
  if(t<0.)return vec3(0.);
  vec3 p=ro+rd*t;
  float r=length(p.yz);
  if(r>5.2)return vec3(0.);
  float phase=uTime*(.531+.162*uVoltage)+uKick*2.37;
  float theta=atan(p.y,p.z+.00001);
  float front=(1.-smoothstep(2.37,4.012,abs(p.y)))*(1.-smoothstep(1.06,1.873,abs(p.z)));
  float pitches=r*3.481-phase+.027*sin(r*6.73-1.18*phase+theta*3.);
  float w=clamp(t/(uSize.y*slope),.0001,.33);
  float rings=contour(fract(pitches)-.5,.047,w*1.57);
  float ripple=contour(fract(pitches+.142)-.5,.013,w*1.452);
  float arc=(.396+.604*square(cos(2.*theta+5.432*r+phase*1.182)));
  float fading=gauss(r*.738);
  float edge=abs(p.z)-1.499+.024*sin(2.6*p.y-phase*2.74);
  float boundary=contour(edge,.029,w);
  float wire=contour(edge+.069,.008,w)+.39*contour(edge-.083,.01,w);
  float oil=fieldNoise(vec3(p.x*2.64,p.y*1.38,p.z*4.39));
  float fiber=p.z*11.83+oil*.56+sin(phase*2.12+p.y*4.381)*.293;
  float streak=contour(fract(fiber)-.5,.048,w*5.41);
  float hot=gauss(p.z*1.878);
  float link=exp(-kappaL*side);
  vec3 rim=mix(gold,vec3(1.327,.268,.03),side*.41);
  vec3 c=amber*(.018+oil*oil*.097+streak*.165*oil);
  float wave=sin(p.z*29.81+theta*4.+phase*2.08+.61*sin(17.74*r+phase*3.041));
  float lace=contour(fract(pitches*1.5+.19*wave)-.5,.046,w*2.141);
  float filament=gauss((p.z+.096*sin(p.y*2.+phase))*18.);
  c+=gold*(lace*oil*.153+filament*.146)*(.77+.61*arc)*(.32+.68*link);
  c+=gold*filament*streak*(.15+.721*fading);
  c+=rim*(boundary*.64+.167*wire)*(.53+1.917*oil*oil)*(.37+.53*fading);
  c+=mix(amber,gold,.26)*(rings*1.296+ripple*.85)*arc*(.16+.84*link)*(.38+.52*hot)*fading;
  c+=vec3(1.21,.814,.271)*rings*rings*arc*link*fading*(.891+uBurst);
  c+=vec3(1.05,.22,.021)*(.226+.874*link)*gauss(r*2.653)*(.38+.74*uBurst);
  return c*front*(.911+.62*uBurst);
}

vec3 barrier(vec3 p) {
  float u=(p.x-entrance)/width;
  float r=length(p.yz);
  float d=abs(u-.5)-.5;
  float glow=gauss(d*11.5);
  float fade=(1.-smoothstep(2.35,3.985,abs(p.y)))*(1.-smoothstep(1.215,1.867,abs(p.z)));
  float beam=gauss((abs(p.z)-1.476)*8.61);
  float decay=exp(-kappaL*sat(u));
  float inside=1.-smoothstep(-.016,.091,d);
  float cloud=gauss(r*1.653);
  vec3 c=vec3(1.36,.274,.021)*glow*(.036+.497*beam+.22*cloud);
  c+=amber*inside*decay*(.022+.184*cloud+.108*beam);
  return c*fade;
}

// A separate integral traverses the much larger valence region. The
// outer phase wraps and the 3d orbital are fixed in the same moving frame.
vec3 outerField(vec3 ro,vec3 rd,float seed){
  vec3 center=vec3(-.21,-.108,0.);
  float b=dot(ro-center,rd);
  float impact2=dot(cross(ro-center,rd),cross(ro-center,rd));
  float h=sqrt(max(0.,square(SHELL_RADIUS)-impact2));
  float start=max(0.,-b-h);
  float dz=max(0.,-b+h-start)/48.;
  vec3 sum=vec3(0.);
  for(int i=0;i<48;i++){
    vec3 p=ro+rd*(start+(float(i)+.289+.423*seed)*dz)-center;
    float r=length(p);
    vec3 q=orbitalFrame*p;
    float phase=atan(q.y+.00001,q.x)+r*.019;
    float radius=length((p+vec3(.238,-.071,0.)*p.z).xy);
    float layers=fieldNoise(p*.102);
    float polar=smoothstep(.012,.51,length(q.xy));
    float az=sin(2.*phase)*polar;
    float front=sin(.621*radius-.67*uTime+layers*1.134+.586*az);
    float f=exp(-.0047*q.z*q.z)*(1.-smoothstep(28.,55.,r));
    float w=.036+.192*gauss(front*4.21);
    w*=.682+1.04*az*az;
    vec3 tone=mix(vec3(.016,.297,.886),vec3(.431,.026,.933),.5+.5*az);
    float sheet=q.z+8.6*sin(phase*2.-.36+r*.159)*polar+2.73*layers;
    float crest=gauss(sheet*.243);
    float twist=sin(.928*radius+2.*phase-.472*uTime+layers*2.71);
    vec3 plume=tone*(w+crest*.18);
    plume+=mix(aqua,violet,.5+.5*az)*gauss(twist*4.93)*crest*.266*polar;
    float drift=sin(4.*phase+.213*r-.37*uTime+layers*3.84);
    float braid=sin(6.*phase-.481*r+.24*uTime+.48*drift);
    vec3 fringe=mix(vec3(.104,.735,1.103),vec3(.967,.152,1.221),.5+.5*az);
    float web=gauss(braid*4.971)+.523*gauss((braid-.36)*11.43);
    plume+=fringe*web*crest*(.107+.62*layers*layers)*polar*gauss((radius-23.)*.055);
    sum+=plume*layers*layers*f*dz*smoothstep(3.45,14.,radius);
  }
  return sum*.106;
}

void main(){
  vec3 rd=normalize(ray),ro=uEye;
  vec3 nucleus=orbitalShape.xyz;
  float span=dot(nucleus-ro,rd);
  float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uSamplePhase);
  float dt=10.24/float(STEPS);
  vec3 col=vec3(.00072,.00181,.0093);
  vec3 dir=orbitalFrame*rd;
  float throughput=1.;
  vec3 nearCore=ro+span*rd-nucleus;
  float impact=length(nearCore);
  col+=outerField(ro,rd,seed);
  col+=(vec3(.002,.003,.016)+.017*indigo)*gauss(impact*.29);
  float beamTime=-dot(rd.yz,ro.yz)/max(.001,dot(rd.yz,rd.yz));
  float wallTime=dot(vec3(1.48,0.,0.)-ro,rd);
  // Stratification remains fixed in sensor space during interactive motion.
  // Cloud, beam and slab each have their own bounded integration interval.
  for(int j=0;j<STEPS;j++){
    float dz=-5.12+(float(j)+seed)*dt;
    vec3 r=nearCore+rd*dz;
    if(dot(r,r)<25.){
      vec4 cloud=orbital(orbitalFrame*r/orbitalShape.w,dir,dt/orbitalShape.w);
      col+=cloud.rgb*throughput*dt;
      throughput*=exp(-cloud.a*dt);
    }
    vec3 beamPos=ro+rd*(dz+beamTime);
    if(abs(beamPos.z)<1.616&&abs(beamPos.y)<1.427&&abs(beamPos.x)<42.)
      col+=transport(beamPos)*dt*(1.-smoothstep(14.,42.,abs(beamPos.x)));
    vec3 wallPos=ro+rd*(dz+wallTime);
    if(wallPos.x>entrance-.17&&wallPos.x<exitX+.17)col+=barrier(wallPos)*dt;
  }
  col+=membrane(ro,rd,0.)+membrane(ro,rd,1.);
  // Analytic white-gold nucleus and the very narrow axial flare. Preserve a
  // subpixel core at the far side of the shell using the ray footprint.
  float px=max(.42*span/uSize.y,.0001);
  float star=contour(impact,.059,px);
  // The intense core has a weak extended halo scattered in the inner
  // cloud. It remains visible through the parent site at wide angles.
  float aura=gauss(impact*1.562)*.113+gauss(impact*.572)*.018;
  col+=mix(vec3(.052,.533,.893),gold,.31)*aura;
  // A narrow angle of forward scatter keeps the unresolved nucleus
  // luminous alongside the other silicon sites in the lattice.
  // Limit the scatter by the finite size of the inner electron cloud.
  // An unbounded angular kernel would fill an entire distant atom white.
  float sigma=max(.001,span*.00381);
  float blur=sigma*inversesqrt(1.+square(sigma/(.146*SHELL_RADIUS)));
  float flux=square(blur)/(square(blur)+1.79+square(px));
  col+=vec3(.341,.812,1.68)*flux*gauss(impact/blur)*.839;
  col+=vec3(1.,.813,.672)*flux*gauss(impact*2./blur)*1.791;
  col+=vec3(.141,.569,.867)*flux*gauss(impact*.425/blur)*.157;
  vec3 lens=mat3(uLocalView)*nearCore;
  float line=contour(lens.y,.007,px)*gauss(lens.x*.741);
  float crossLine=contour(lens.y+.627*lens.x,.006,px)+contour(lens.y-.627*lens.x,.006,px);
  col+=gold*(12.1*star+1.104*line+.272*crossLine*gauss(impact*2.46));
  col+=vec3(.642,.191,.034)*gauss(impact*4.018);
  if(uMode==2)col=vec3(sat(sqrt(luma(col))*.91));
  if(uMode==3)col*=vec3(.63,1.14,1.08);
  if(uMode==4)col*=vec3(.68,.81,.77);
  // Focus is integrated through the volume. The proxy's raster depth
  // belongs to the rear surface of the shell, far behind the field.
  gl_FragColor=vec4(col,0.);
}
`;function Va(c){const t=new Uint8Array(262144),e=it(871256);for(let u=0;u<t.length;u++)t[u]=Math.floor(e()*256);const s=new yr(t,64,64,64);s.format=1028,s.wrapS=s.wrapT=s.wrapR=1e3,s.minFilter=s.magFilter=1006,s.needsUpdate=!0;const i=new Tt,n=[-1.863,.012,0,1.357],r={...c.u,...ue({vapor:s,kappaL:0,orbitalFrame:i,orbitalShape:n})},o=he*De[5],a=new Y({uniforms:r,defines:{STEPS:148,SHELL_RADIUS:o.toFixed(6)},depthWrite:!0,depthTest:!0,side:1,vertexShader:rt+`
      varying vec3 ray;
      void main(){
        vec3 point=(partModel()*vec4(position,1.)).xyz;
        ray=point-uEye;
        gl_Position=toClip(uLocalView*vec4(point,1.));
      }`,fragmentShader:ht+Da}),l=H(c.scene,new qe(o,160,112),a,Jn);return l.name="wavefunction",l.renderOrder=-5,l.frustumCulled=!1,r}function Wa(c,t){const e=it(7460062),s=[];for(let o=0;o<462e3;o++){const a=e()*4.9-2.45,l=e()*4.9-2.45,u=e()*3.8-1.9,h=2*a*l*Math.exp(2-2*Math.hypot(a,l,u));e()<h*h&&s.push(a,l,u)}const i=new st;i.setAttribute("position",new D(s,3));const n=new Y({uniforms:t,depthWrite:!1,transparent:!0,...xt(),vertexShader:rt+`
    uniform mat3 orbitalFrame;
    uniform vec4 orbitalShape;
    varying vec3 color;
    void main(){
      float h=hash(position.xy);
      vec3 jitter=.051*sin(uTime*.77+position.zxy*23.7+h*5.31);
      vec3 p=transpose(orbitalFrame)*(position+jitter)*orbitalShape.w+orbitalShape.xyz;
      vec4 mv=uLocalView*vec4(p,1.);
      gl_Position=toClip(mv);
      float size=(.0067+.032*h*h*h)*uSize.y/max(.15,-mv.z);
      gl_PointSize=clamp(size,.68,5.);
      color=position.x*position.y<0.?vec3(.57,.126,1.):vec3(.05,.756,1.23);
      color*=min(1.,size*size)*.334*pow(h,3.)*(1.+.81*cos(uTime*2.+position.z*19.));
      if(uMode==2)color*=.23;
    }`,fragmentShader:`
    varying vec3 color;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      gl_FragColor=vec4(color*exp2(-6.*dot(p,p)),1.);
    }`}),r=new Sn(i,n);r.frustumCulled=!1,c.scene.add(r)}function Ua(c,t){const e=new Kt().copy(new mt),s=[];for(let n=0;n<3;n++)for(let r=0;r<7;r++)s.push(n,r/7);e.setAttribute("packet",new kt(new Float32Array(s),2)),e.instanceCount=s.length/2;const i=H(c.scene,e,new Y({uniforms:t,transparent:!0,depthWrite:!1,...xt(),side:2,vertexShader:rt+`
      attribute vec2 packet;
      uniform float kappaL;
      varying vec2 q;
      varying vec3 tint;
      void main(){
        float left=step(packet.x,1.1);
        float reflection=step(.5,packet.x)*left;
        float direction=1.-2.*reflection;
        float travel=fract(packet.y+direction*(uTime*.131+uBiasTime*.148+uKick*.217));
        float x=mix(1.921,-9.,left)+10.*travel;
        float y=mix(.0,1.-reflection*2.,left)*(.86+.112*cos(1.64*x));
        float z=(.96+.13*sin(x*1.47))*left+.89;
        vec4 point=uLocalView*vec4(x,y,z,1.);
        point.xyz+=mat3(uLocalView)*vec3(position.x*.381*direction,position.y*.163,0.);
        q=uv*2.-1.;
        tint=mix(vec3(.018,1.36,1.57),vec3(1.71,.462,.06),reflection);
        tint*=mix(.15+exp(-kappaL*.44)*3.2,1.,left)*smoothstep(0.,.048,travel)*(1.-smoothstep(.923,1.,travel));
        gl_Position=toClip(point);
      }`,fragmentShader:`
      varying vec2 q;
      varying vec3 tint;
      void main(){
        float body=(1.-smoothstep(.072,.19,abs(q.y)))*step(q.x,.728);
        float head=1.-smoothstep(.08,.21,abs(q.x-.711+abs(q.y)*.67));
        float stroke=max(head,body)*smoothstep(-1.,-.76,q.x)*(1.-smoothstep(.71,.976,abs(q.y)));
        gl_FragColor=vec4(stroke*tint*.73,1.);
      }`}));i.frustumCulled=!1,i.name="probabilityCurrent",i.layers.enable(1),i.renderOrder=4}function ja(){const c=new Ve(6,{fog:132379}),t=Va(c);return Wa(c,t),qa(c,t),We(c,16400,34,41211,1.94),Oa(c,t),La(c,t),Ua(c,t),We(c,4200,11,23435,.81),c.labels=[[[1.18,1.227,0],"Oxide barrier","E < V₀"],[[-2.807,1.383,0],"3dₓᵧ orbital","Probability  |ψ|²"]],c}const Ja=[null,ea,sa,ha,Ma,Na,ja];function Ha(c){const t=new Set,e=new Map;function s(b,w){return e.has(b)||e.set(b,w()),e.get(b)}function i(b){return t.add(b.buffer),b}function n(b){let w=b.array;if(b.isInterleavedBufferAttribute){w=new Float32Array(b.count*b.itemSize);for(let S=0;S<b.count;S++)for(let k=0;k<b.itemSize;k++)w[S*b.itemSize+k]=b.getComponent(S,k)}return{data:i(w),size:b.itemSize,instanced:b.isInstancedBufferAttribute||b.data?.isInstancedInterleavedBuffer,normalized:b.normalized}}function r(b){b.boundingSphere===null&&b.computeBoundingSphere();const w=b.boundingSphere;return[...w.center.toArray(),w.radius]}function o(b){return s(b,()=>({bound:r(b),attributes:Object.fromEntries(Object.entries(b.attributes).map(([w,S])=>[w,n(S)])),index:b.index&&n(b.index),instances:b.isInstancedBufferGeometry?b.instanceCount:null}))}function a(b){return s(b,()=>{if(b.cached)return{type:"texture",key:b.name};const{width:w,height:S,depth:k}=b.image,A=b.isCanvasTexture?b.image.transferToImageBitmap():null;A&&t.add(A);const _=A?null:i(b.image.data),E={};b.mipmaps.length&&(E.mipmaps=b.mipmaps.map(({width:N,height:O,data:W})=>({width:N,height:O,data:i(W)})));for(const N of["type","format","colorSpace","wrapS","wrapT","wrapR","anisotropy","minFilter","magFilter","flipY","generateMipmaps"])b[N]!==void 0&&(E[N]=b[N]);return{type:"texture",key:b.name,width:w,height:S,depth:k,pixels:_,bitmap:A,opts:E}})}function l(b){return b?.isTexture?a(b):b?.isMatrix3?{type:"matrix3",entries:b.elements}:b}function u(b){return s(b,()=>Object.fromEntries(Object.entries(b).filter(([w])=>!(w in c.u)).map(([w,{value:S}])=>[w,l(S)])))}function h(b){return b===c.solid?"solid":b===c.mill?"mill":s(b,()=>{const w={};for(const S of["vertexShader","fragmentShader","defines","transparent","depthWrite","depthTest","blending","blendSrc","blendDst","blendSrcAlpha","blendDstAlpha","side","polygonOffset","polygonOffsetFactor","polygonOffsetUnits","opacity","dashSize","gapSize"])b[S]!==void 0&&(w[S]=b[S]);return b.color&&(w.color=b.color.toArray()),{type:b.type,opts:w,map:b.map?a(b.map):null,params:b.uniforms?u(b.uniforms):null}})}function f(b){return b.updateMatrix(),{type:b.type,name:b.name,matrix:b.matrix.elements,layers:b.layers.mask,frustumCulled:b.frustumCulled,order:b.renderOrder,geo:b.geometry&&o(b.geometry),mat:b.material&&h(b.material),bound:b.instanceMatrix&&r(b),transforms:b.instanceMatrix&&i(b.instanceMatrix.array),children:b.children.map(f)}}const{index:d,cfg:p,labels:m,atoms:g,bonds:y}=c,M=c.scene.children.map(f);self.postMessage({index:d,cfg:p,labels:m,atoms:g,bonds:y,children:M},Array.from(t))}self.onmessage=c=>{const{index:t,artwork:e}=c.data;as.clear();for(const s of e)as.set(s,{isTexture:!0,name:s,cached:!0});try{Ha(Ja[t]())}catch(s){self.postMessage({index:t,failure:s.message})}}})();
