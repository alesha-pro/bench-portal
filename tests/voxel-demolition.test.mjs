import test from 'node:test';
import assert from 'node:assert/strict';
import { VoxelGrid, material } from '../games/teardown-voxel-demolition-astra/engine.js';
import { makeSpecimen } from '../games/teardown-voxel-demolition-astra/specimens.js';

test('a severed roof detaches as one face connected rigid cluster',()=>{
  const grid=new VoxelGrid();
  for(let y=0;y<5;y+=1)grid.put(0,y,0,'wood');
  for(let x=1;x<=3;x+=1)grid.put(x,4,0,'tile');
  grid.put(4,0,0,'rock');
  grid.cut(grid.index(0,2,0),[]);
  const groups=grid.detach();
  assert.deepEqual(groups.map(group=>group.length),[5]);
  assert.equal(grid.collapsed,5);
  assert.equal(grid.live.size,3);
  assert.deepEqual(grid.detach(),[]);
});
test('radial blast removes the sphere and preserves its corners',()=>{
  const grid=new VoxelGrid();
  for(let x=-2;x<=2;x+=1)for(let y=1;y<=5;y+=1)for(let z=-2;z<=2;z+=1)grid.put(x,y,z,'brick');
  assert.equal(grid.blast([0,3,0],2).length,33);
  assert.equal(grid.cells[grid.index(2,3,0)],0);
  assert.equal(grid.cells[grid.index(2,4,0)],material.brick);
});
test('wood propagates fire one neighbor at a time and stone blocks it',()=>{
  const grid=new VoxelGrid();
  for(let x=0;x<5;x+=1)grid.put(x,0,0,x===3?'rock':'wood');
  assert.equal(grid.ignite(grid.index(3,0,0)),false);
  assert.equal(grid.ignite(grid.index(0,0,0)),true);
  grid.fireStep();
  assert.deepEqual([...grid.burning.keys()],[grid.index(0,0,0)]);
  for(let i=0;i<42;i+=1)grid.fireStep();
  for(const x of [0,1,2])assert.equal(grid.cells[grid.index(x,0,0)],0);
  assert.equal(grid.cells[grid.index(3,0,0)],material.rock);
  assert.equal(grid.cells[grid.index(4,0,0)],material.wood);
});
test('a cut through pillars drops a roof and undo restores materials and fire ages',()=>{
  const g=new VoxelGrid();
  for(let x of [-2,2])for(let y=0;y<4;y+=1)g.put(x,y,0,'wood');
  for(let x=-2;x<=2;x+=1)g.put(x,4,0,'tile');
  g.ignite(g.index(2,3,0));g.fireStep();const saved=g.snapshot();
  assert.equal(g.slice([0,2,1],0,-1).length,2);
  assert.equal(g.detach()[0].length,7);
  g.restore(saved);assert.equal(g.live.size,13);assert.equal(g.collapsed,0);
  assert.equal(g.burning.get(g.index(2,3,0)),1);
});
test('each specimen begins fully supported and every ray sees its nearest remaining block',()=>{
  for(const i of [0,1,2]){
    const g=makeSpecimen(i);
    assert.ok(g.live.size>6000);
    assert.deepEqual(g.detach(),[]);
  }
  const g=new VoxelGrid();
  g.put(0,1,0,'brick');g.put(0,1,-2,'glass');
  const pick=()=>g.pick([.5,1.5,15],[0,0,-1]);
  assert.equal(pick(),g.index(0,1,0));g.cut(pick(),[]);
  assert.equal(pick(),g.index(0,1,-2));
});
