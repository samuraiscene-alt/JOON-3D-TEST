import * as THREE from 'three';

const components = ['x', 'y', 'z', 'w'];

export function enableFullSkinning(mesh) {
  const sets = [];
  for (let i = 1; mesh.geometry.hasAttribute(`weights_${i}`); i++) sets.push(i);
  if (!sets.length) return;

  const declarations = sets.map(i => `attribute vec4 joints_${i}; attribute vec4 weights_${i};`).join('\n');
  const base = components.map(c =>
    `if (skinWeight.${c} > 0.0) fullSkin += skinWeight.${c} * getBoneMatrix(skinIndex.${c});`);
  const extra = sets.flatMap(i => components.map(c =>
    `if (weights_${i}.${c} > 0.0) fullSkin += weights_${i}.${c} * getBoneMatrix(joints_${i}.${c});`));
  const skinBase = `#ifdef USE_SKINNING
    mat4 fullSkin = mat4(0.0);
    ${[...base, ...extra].join('\n')}
    fullSkin = bindMatrixInverse * fullSkin * bindMatrix;
  #endif`;

  const install = material => {
    const previous = material.onBeforeCompile;
    material.onBeforeCompile = function (shader, renderer) {
      previous.call(this, shader, renderer);
      shader.vertexShader = shader.vertexShader
        .replace('#include <skinning_pars_vertex>', `#include <skinning_pars_vertex>\n${declarations}`)
        .replace('#include <skinbase_vertex>', skinBase)
        .replace('#include <skinnormal_vertex>', `#ifdef USE_SKINNING
          objectNormal = (fullSkin * vec4(objectNormal, 0.0)).xyz;
          #ifdef USE_TANGENT
            objectTangent = (fullSkin * vec4(objectTangent, 0.0)).xyz;
          #endif
        #endif`)
        .replace('#include <skinning_vertex>', `#ifdef USE_SKINNING
          transformed = (fullSkin * vec4(transformed, 1.0)).xyz;
        #endif`);
    };
    material.customProgramCacheKey = () => `full-skin-${sets.length}`;
    material.needsUpdate = true;
  };
  install(mesh.material);
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  install(mesh.customDepthMaterial);
}
