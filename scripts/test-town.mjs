import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
const source=fs.readFileSync(new URL("../src/lib/town.ts",import.meta.url),"utf8");
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {landmarks,poseFor,clampPose,overview,townCopy}=await import("data:text/javascript;base64,"+Buffer.from(code).toString("base64"));
assert.equal(landmarks.length,4);
assert.equal(new Set(landmarks.map(x=>x.id)).size,4);
for(const l of landmarks){
 const pose=poseFor(l.id);
 assert.ok(Object.values(pose).every(Number.isFinite));
 assert.equal(pose.x,l.point[0]);assert.equal(pose.z,l.point[2]);
 assert.ok(pose.distance>=8&&pose.distance<=38);
 assert.ok(l.mn.name&&l.en.name&&l.mn.description&&l.en.description);
}
assert.deepEqual(clampPose({yaw:2,pitch:100,distance:-1,x:60,z:-60}),{yaw:2,pitch:1.21,distance:8,x:9,z:-10});
assert.deepEqual(clampPose(overview),overview);
assert.deepEqual(Object.keys(townCopy.mn),Object.keys(townCopy.en));
console.log("PASS: four bilingual landmarks, finite camera targets, zoom/pan/pitch limits, language keys");
