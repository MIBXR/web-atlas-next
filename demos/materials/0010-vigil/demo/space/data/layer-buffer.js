// The standalone HTML is shared by the gallery, the star map and offline exports.
(() => {
  const block = `layout(std140) uniform LayerGeometry {
    int uLStart[MAXL];
    int uLEnd[MAXL];
    vec4 uLA[MAXL];
    vec4 uGrad[MAXL];
  };`;

  // std140 arrays use a 16-byte stride, including the two scalar index arrays.
  const upload = `
    if (!this.layerBuffer) {
      this.layerBuffer = gl.createBuffer();
      this.layerData = new Float32Array(MAXL * 16);
      this.layerIndices = new Int32Array(this.layerData.buffer);
      gl.uniformBlockBinding(pr.p, gl.getUniformBlockIndex(pr.p, 'LayerGeometry'), 0);
    }
    for (let j = 0; j < MAXL; j++) {
      this.layerIndices[j * 4] = st.starts[j];
      this.layerIndices[(MAXL + j) * 4] = st.ends[j];
    }
    this.layerData.set(st.la, MAXL * 8);
    this.layerData.set(U.grad, MAXL * 12);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, this.layerBuffer);
    gl.bufferData(gl.UNIFORM_BUFFER, this.layerData, gl.DYNAMIC_DRAW);
  `;

  window.PIECE_HTML = window.PIECE_HTML
    .replace('uniform int uLStart[MAXL]; uniform int uLEnd[MAXL]; uniform vec4 uLA[MAXL];', block)
    .replace('uniform vec4 uGrad[MAXL];', '')
    .replace('gl.uniform1iv(u.uLStart, st.starts); gl.uniform1iv(u.uLEnd, st.ends); gl.uniform4fv(u.uLA, st.la);', upload)
    .replace('gl.uniform4fv(u.uGrad, U.grad);', '');
})();
