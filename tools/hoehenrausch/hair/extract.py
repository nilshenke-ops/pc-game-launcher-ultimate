# strands of the Blender demo hair styles -> numpy, glTF axes (y up, z front), relative to their head
import bpy,sys,numpy as np
col,key,out,K=sys.argv[-4],sys.argv[-3],sys.argv[-2],int(sys.argv[-1])
bpy.ops.wm.open_mainfile(filepath='hair_nodes-female_hair_styles.blend',load_ui=False,use_scripts=False)
vl=bpy.context.view_layer
for lc in vl.layer_collection.children['Hair'].children: lc.exclude=lc.name!=col
vl.update(); dg=bpy.context.evaluated_depsgraph_get()
ax=lambda p:np.stack([p[:,0],p[:,2],-p[:,1]],1)
L=[];G=[];g0=0
for o in bpy.data.collections[col].objects:
    if o.type!='CURVES' or 'eye' in o.name: continue
    d=o.evaluated_get(dg).data; n=len(d.curves); p=np.empty(len(d.points)*3,np.float32); d.attributes['position'].data.foreach_get('vector',p); p=p.reshape(-1,3)
    off=np.empty(n+1,np.int32); d.curve_offset_data.foreach_get('value',off)
    gi=np.arange(n)
    if 'guide_curve_index' in d.attributes and d.attributes['guide_curve_index'].domain=='CURVE': gi=np.empty(n,np.int32); d.attributes['guide_curve_index'].data.foreach_get('value',gi)
    for i in range(n):
        q=p[off[i]:off[i+1]]
        if len(q)<2: continue
        s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
        if s[-1]<1e-4: continue
        t=np.linspace(0,s[-1],K); L.append(np.stack([np.interp(t,s,q[:,k]) for k in range(3)],1)); G.append(g0+gi[i])
    g0+=n; print(o.name,n)
P=np.array(L,np.float32); P=ax(P.reshape(-1,3)).reshape(P.shape)
h=bpy.data.objects['head'].data; hv=np.empty(len(h.vertices)*3,np.float32); h.vertices.foreach_get('co',hv); hn=np.empty_like(hv); h.vertices.foreach_get('normal',hn)
np.savez(out,P=P,G=np.array(G),hv=ax(hv.reshape(-1,3)),hn=ax(hn.reshape(-1,3))); print(P.shape,P.min((0,1)),P.max((0,1)))
