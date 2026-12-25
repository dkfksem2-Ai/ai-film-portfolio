(() => {
  "use strict";
  const entries = {"L":"assets/v4-pack/room241-L/manifest-3240d39827b9fa19e37e.js","R":"assets/v4-pack/room241-R/manifest-0de65a6ed251b926bce0.js","E":"assets/v4-pack/room241-E/manifest-41f866c6f3ebc525deec.js"};
  const P = window.W4, T = window.THREE;
  const rooms = new Map();
  const wrappers = new WeakMap();
  let active = [];

  function replaceOne(source, token, replacement) {
    const at = source.indexOf(token);
    if (at < 0 || source.indexOf(token, at + token.length) >= 0)
      throw Error("room241 shader " + token);
    return source.slice(0, at) + replacement + source.slice(at + token.length);
  }

  function cellTable(meta, pages) {
    const count = 67 * 67 * pages;
    const bits = Uint8Array.from(atob(meta.mask), c => c.charCodeAt(0));
    if (bits.length !== Math.ceil(count / 8) ||
        !Number.isInteger(meta.cols) || meta.cols < 1 || meta.cols > 128 ||
        meta.w !== meta.cols * 64 ||
        meta.h !== Math.ceil(meta.cells / meta.cols) * 64 ||
        meta.h > 8192 || meta.cells < 1 || meta.cells > count)
      throw Error("room241 sparse metadata");

    const out = new Uint8Array(count * 4);
    let n = 0;
    for (let k = 0; k < count; k++) {
      if (!(bits[k >> 3] >> (k & 7) & 1)) continue;
      out.set([n % meta.cols, Math.floor(n / meta.cols), 255, 255], k * 4);
      n++;
    }
    if (n !== meta.cells) throw Error("room241 sparse count");

    const t = new T.DataTexture(out, 67, 67 * pages);
    t.minFilter = t.magFilter = T.NearestFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  }

  function materialFor(obj) {
    if (wrappers.has(obj)) return wrappers.get(obj);
    const base = obj.material;
    const mat = base.clone();
    const uniforms = {
      rmTable: {value:null}, rmAtlas: {value:null},
      rmFirst: {value:0}, rmStride: {value:0},
      rmDensity: {value:0}, rmSize: {value:new T.Vector2(1,1)}, rmCells: {value:null}
    };
    const shared = /^(wall|mat_tile|floor_.*)$/.test(obj.name);
    const key = base.customProgramCacheKey();
    mat.customProgramCacheKey = () => `${key}/room241-190/${+shared}`;
    mat.onBeforeCompile = (shader, renderer) => {
      base.onBeforeCompile.call(base, shader, renderer);
      Object.assign(shader.uniforms, uniforms);
      const begin = "#include <begin_vertex>";
      shader.vertexShader = `
        uniform highp sampler2D rmTable;
        uniform int rmFirst, rmStride;
        uniform float rmDensity;
        varying vec2 vRmUV;
        flat varying float vRmUse;
        flat varying float vRmPage;
        flat varying vec4 vRmBounds;
      ` + replaceOne(shader.vertexShader, begin, `
        ${begin}
        {
          vec4 rp = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            int ri = rmFirst + gl_InstanceID * rmStride + gl_VertexID / 4;
            rp = instanceMatrix * rp;
          #else
            int ri = rmFirst + gl_VertexID / 3;
          #endif
          rp = modelMatrix * rp;
          vec4 rf = texelFetch(rmTable, ivec2(ri, 0), 0);
          vec2 plane = rf.z < 1.5 ? rp.yz : (rf.z < 2.5 ? rp.xz : rp.xy);
          float d = mod(rf.w, 256.);
          vRmUV = plane * (d > 0. ? d : rmDensity) + rf.xy;
          vRmUse = rf.z;
          vRmPage = floor(rf.w / 256.);
          vRmBounds = vec4(0., 0., 4096., 4096.);
          if (textureSize(rmTable, 0).y > 1)
            vRmBounds = texelFetch(rmTable, ivec2(ri, 1), 0);
        }
      `);

      let frag = shader.fragmentShader;
      const lobby = "if (vLbUse > .5 && gl_FrontFacing)";
      const hasLobby = frag.includes(lobby);
      const keepLobby = shared && hasLobby ? " && vLbUse <= .5" : "";
      const paint = `
        if (vRmUse > .5 && gl_FrontFacing${keepLobby}) {
          vec4 rp = rmPaint(rmAtlas, rmCells, vRmPage, vRmUV, rmSize);
          diffuseColor.rgb = diffuseColor.rgb * (1. - rp.a) + rp.rgb;
        }`;
      if (hasLobby) {
        frag = replaceOne(frag, lobby, paint + " else " + lobby);
      } else {
        const color = "#include <color_fragment>";
        frag = replaceOne(frag, color, color + "\n" + paint);
      }
      shader.fragmentShader = `
        uniform sampler2D rmAtlas;
        uniform highp sampler2D rmCells;
        uniform vec2 rmSize;
        varying vec2 vRmUV;
        flat varying float vRmUse;
        flat varying float vRmPage;
        flat varying vec4 vRmBounds;
        vec4 rmPaint(sampler2D atlas, highp sampler2D cells, float row, vec2 px, vec2 size) {
          if (any(lessThan(px, vRmBounds.xy)) ||
              any(greaterThan(px, vRmBounds.zw))) return vec4(0.);
          vec2 c = floor(px / 62.);
          if (min(c.x, c.y) < 0. || max(c.x, c.y) > 66.) return vec4(0.);
          vec4 at = floor(texelFetch(cells, ivec2(c) + ivec2(0, int(row) * 67), 0) * 255. + .5);
          if (at.b < .5) return vec4(0.);
          return textureLod(atlas, (at.rg * 64. + 1. + px - c * 62.) / size, 0.);
        }
      ` + frag;
    };
    const item = {obj, base, mat, uniforms};
    wrappers.set(obj, item);
    return item;
  }

  async function prepare(world, id) {
    let cfg, calls = 0;
    await P.script241(entries[id], value => { cfg = value; calls++; });
    if (calls !== 1 || cfg?.room !== id || cfg.binary !== world.data.binary)
      throw Error(id + " room241 manifest");

    const read = spec => P.bytes241(spec.path, false, [spec.bytes, spec.parts]);
    const [pixels, raw] = await Promise.all([read(cfg.atlas), read(cfg.lookup)]);
    const slots = cfg.bindings.reduce((n, part) => n + part.rows * part.stride, 0);
    const tableRows = raw.length / (slots * 16);
    if (!Number.isInteger(slots) || slots < 1 || slots > 2048 ||
        (tableRows !== 1 && tableRows !== 2))
      throw Error(id + " room241 lookup");

    const values = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
    let pages = 0;
    for (let i = 0; i < slots; i++) {
      const axis = values[i * 4 + 2];
      const code = values[i * 4 + 3];
      if (axis === 0 && code === 0) continue;
      const page = Math.floor(code / 256);
      const d = code % 256;
      if (!Number.isInteger(axis) || axis < 1 || axis > 3 ||
          !Number.isInteger(code) || page < 0 || page > 2 ||
          d < 64 || d > 224 || d % 16 !== 0)
        throw Error(id + " room241 face " + i);
      pages = Math.max(pages, page + 1);
    }
    if (!pages) throw Error(id + " room241 empty lookup");

    const seen = new Set();
    const bindings = cfg.bindings.map(part => {
      const key = `${Number(part.instanced)}/${part.name}`;
      const obj = world.bakeMeshes241.get(key)?.[part.ordinal];
      const geo = obj?.geometry;
      const points = geo?.getAttribute("position")?.count;
      const shape = part.instanced
        ? points === 24 && geo.index?.count === 36 &&
          part.stride === 6 && obj.count === part.rows
        : points === part.stride * 3 && !geo?.index && part.rows === 1;
      if (!obj || !shape || seen.has(obj) || !Number.isInteger(part.first) ||
          part.first < 0 || part.first + part.rows * part.stride > slots)
        throw Error(`${id} ${key}/${part.ordinal}`);
      seen.add(obj);
      return {item:materialFor(obj), first:part.first, stride:part.stride};
    });

    const bitmap = await createImageBitmap(new Blob([pixels], {type:"image/webp"}), {
      imageOrientation:"none", premultiplyAlpha:"none", colorSpaceConversion:"none"
    });
    if (bitmap.width !== cfg.cells.w || bitmap.height !== cfg.cells.h) {
      bitmap.close();
      throw Error(id + " room241 atlas");
    }
    const atlas = new T.Texture(bitmap);
    atlas.flipY = atlas.generateMipmaps = false;
    atlas.colorSpace = T.SRGBColorSpace;
    atlas.minFilter = atlas.magFilter = T.LinearFilter;
    atlas.needsUpdate = true;

    const table = new T.DataTexture(values, slots, tableRows, T.RGBAFormat, T.FloatType);
    table.minFilter = table.magFilter = T.NearestFilter;
    table.generateMipmaps = false;
    table.needsUpdate = true;
    const cells = cellTable(cfg.cells, pages);
    await world.warm265?.(bindings, [atlas, table, cells]);   // 가려진 동안 셰이더·그림 올리기
    return {bindings, atlas, table, cells, size:new T.Vector2(cfg.cells.w, cfg.cells.h), density:cfg.density};
  }

  function leave() {
    for (const {item} of active) {
      if (item.obj.material === item.mat) item.obj.material = item.base;
    }
    active = [];
  }

  // 그림을 받아 올리기만 한다. 화면 재질은 enter()가 바꾼다.
  function load(world, id) {
    if (!rooms.has(id)) {
      rooms.set(id, prepare(world, id).catch(error => {
        rooms.delete(id);
        throw error;
      }));
    }
    return rooms.get(id);
  }

  async function enter(world, id) {
    const room = await load(world, id);
    if (P.zone241 !== id) return;
    for (const {item, first, stride} of room.bindings) {
      const u = item.uniforms;
      u.rmAtlas.value = room.atlas;
      u.rmTable.value = room.table;
      u.rmFirst.value = first;
      u.rmStride.value = stride;
      u.rmSize.value.copy(room.size);
      u.rmCells.value = room.cells;
      u.rmDensity.value = room.density;
      item.obj.material = item.mat;
    }
    active = room.bindings;
    document.body.dataset.roomBake = id;
  }

  P.modules.bake241 = {load, enter, leave};
})();
