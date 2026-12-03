"use strict";
async function playRecordedPrint() {
    const stage = document.querySelector("main");
    const video = stage.querySelector("video");
    const params = new URLSearchParams(location.search);
    const fixed = params.get("t");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    stage.querySelector("canvas").hidden=true;
    stage.querySelector(".controls").hidden=true;
    video.hidden=false;
    video.controls=!params.has("embed");
    video.addEventListener("loadedmetadata",()=>{
        if (fixed !== null || reduced) video.currentTime = fixed === null ? 8.45 : Math.max(0,Math.min(14,Number(fixed)||0));
        else video.play().catch(()=>{video.controls=!params.has("embed")});
    },{once:true});
    const frame = new Promise((resolve, reject) => {
        const listen = new AbortController();
        const {signal} = listen;
        function check() {
            if (video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
            listen.abort();
            resolve();
        }
        video.addEventListener("loadeddata", check, {signal});
        video.addEventListener("seeked", check, {signal});
        video.addEventListener("error", () => {
            listen.abort();
            reject(video.error);
        }, {signal});
    });
    video.preload="auto";
    video.load();
    await AtlasMaterialLoading.track(frame);
}
const preparePrint = (async function () {
    const stage = document.querySelector("main");
    const canvas = stage.querySelector("canvas");
    const controls = stage.querySelector(".controls");
    const button = controls.querySelector("button");
    const icon = button.querySelector("path");
    const slider = controls.querySelector("input");
    const number = controls.querySelector("output");
    const params = new URLSearchParams(location.search);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const duration = 14;
    const layers = [
        {id:"stock", title:"L1 · 纸与感光涂层", desc:"暖黄感光面、涂布边缘和纸纹。显影时可透过湿边看见同一张涂层。", kind:"bitmap", tag:"位图"},
        {id:"glass", title:"L2 · 窗光与玻璃", desc:"缓移的窗影和接触玻璃的两道斜边高光。", kind:"code", tag:"代码"},
        {id:"specimen", title:"L3 · 蕨叶", desc:"蹄盖蕨、叶尖弯曲与纸面投影。显影发生时叶片转为浅色印痕。", kind:"bitmap", tag:"位图＋着色"},
        {id:"figure", title:"L4 · 印相师", desc:"俯身角色、随前臂下压的滴管，以及分区摆动的发尾和围裙。", kind:"bitmap", tag:"位图＋形变"},
        {id:"drop", title:"L5 · 水滴", desc:"约 2.4 秒开始积水，3.5 秒离开滴管，4.02 秒触纸后泛起三道细纹。", kind:"code", tag:"代码"},
        {id:"wash", title:"L6 · 显影与送纸", desc:"水痕沿纸纤维扩张，经过处改变涂层、蕨叶、人物及版面用色；新纸从下方送入。", kind:"code", tag:"着色器"},
        {id:"type", title:"L7 · 图版文字", desc:"透明排字片上的刊头、标题、物种名、工序读数与曝光色阶。", kind:"bitmap", tag:"位图"}
    ];
    const state = Object.fromEntries(layers.map(layer => [layer.id,true]));
    state.checker = false;
    state.showMesh = false;
    const gl = canvas.getContext("webgl", {alpha:true, premultipliedAlpha:true, antialias:false, depth:false, stencil:false, preserveDrawingBuffer:true});
    if (!gl) throw new Error('WebGL unavailable');
    const vertex = "attribute vec2 position; varying vec2 point; void main(){ point=position*.5+.5; gl_Position=vec4(position,0.,1.); }";
    const program = gl.createProgram();
    function shader(type, source) {
        const handle = gl.createShader(type);
        gl.shaderSource(handle, source);
        gl.compileShader(handle);
        if (!gl.getShaderParameter(handle,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(handle));
        gl.attachShader(program,handle);
    }
    shader(gl.VERTEX_SHADER,vertex);
    shader(gl.FRAGMENT_SHADER,window.fragmentSource);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]),gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program,"position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const time = gl.getUniformLocation(program,"time");
    const pixel = gl.getUniformLocation(program,"pixel");
    const layerFlags = gl.getUniformLocation(program,"visible[0]");
    const meshFlag = gl.getUniformLocation(program,"showMesh");
    await Promise.all(Array.from(document.querySelectorAll("img[data-texture]"),async (img,i)=>{
        await AtlasMaterialLoading.image(img);
        gl.activeTexture(gl.TEXTURE0+i);
        gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
        gl.uniform1i(gl.getUniformLocation(program,img.dataset.texture),i);
    }));
    const fixed = params.has("t");
    let sec = fixed ? Math.max(0,Math.min(duration,Number(params.get("t")) || 0)) : reduced.matches ? 8.45 : 0;
    let playing = !fixed && !reduced.matches;
    let origin = performance.now()-sec*1000;
    let raf = 0;
    let timer;
    let notifyTick;
    function draw(frame) {
        gl.uniform1f(time,frame);
        gl.uniform2f(pixel,1/canvas.width,1/canvas.height);
        gl.drawArrays(gl.TRIANGLES,0,6);
        slider.value = frame.toFixed(2);
        number.value = frame.toFixed(1)+" / 14 s";
    }
    function redraw() {
        gl.uniform1iv(layerFlags,layers.map(layer => Number(state[layer.id])));
        gl.uniform1i(meshFlag,Number(state.showMesh));
        draw(sec);
    }
    function setTime(seconds) {
        sec=Math.max(0,Math.min(duration,seconds));
        origin=performance.now()-sec*1000;
        draw(sec);
        if (notifyTick) notifyTick(sec);
    }
    function resize() {
        const sampling = Math.min(devicePixelRatio || 1,1.8);
        const w = Math.max(3,Math.round(Math.min(2400,stage.clientWidth*sampling)/3)*3);
        if (canvas.width !== w || canvas.height !== w*2/3) {
            canvas.width=w;
            canvas.height=w*2/3;
            gl.viewport(0,0,canvas.width,canvas.height);
        }
        draw(sec);
    }
    function loop(now) {
        sec=((now-origin)*.001)%duration;
        draw(sec);
        notifyTick(sec);
        raf=requestAnimationFrame(loop);
    }
    function playingIcon() {
        button.setAttribute("aria-label",playing?"Pause":"Play");
        icon.setAttribute("d",playing?"M8 5v14M16 5v14":"m7 4 13 8-13 8z");
    }
    function setPlaying(next) {
        playing=next;
        cancelAnimationFrame(raf);
        if (playing && !document.hidden) {
            origin=performance.now()-sec*1000;
            raf=requestAnimationFrame(loop);
        }
        playingIcon();
    }
    function show() {
        clearTimeout(timer);
        stage.classList.add("show");
        timer=setTimeout(()=>stage.classList.remove("show"),1650);
    }
    stage.addEventListener("pointermove",show);
    stage.addEventListener("pointerdown",show);
    stage.addEventListener("pointerleave",()=>stage.classList.remove("show"));
    button.addEventListener("click",()=>setPlaying(!playing));
    slider.addEventListener("input",()=>{
        setPlaying(false);
        setTime(Number(slider.value));
    });
    document.addEventListener("keydown",event=>{
        if (event.code==="Space" && !["INPUT","BUTTON"].includes(event.target.tagName)) {
            event.preventDefault();
            setPlaying(!playing);
            show();
        }
    });
    document.addEventListener("visibilitychange",()=>{
        if (document.hidden) cancelAnimationFrame(raf);
        else if (playing) setPlaying(true);
    });
    reduced.addEventListener("change",event=>{if(!fixed)setPlaying(!event.matches)});
    canvas.hidden=false;
    controls.hidden=params.has("embed");
    redraw();
    resize();
    notifyTick=window.installStudyInspector({
        layers, meshLayers:["figure"], duration, aspect:"3 / 2", state, redraw, setTime, setPlaying,
        assetNote:"蕨叶、人物、纸纹和两张英文排字片分别取自成品纹理。人物叠层显示按位移场取样的三角网格，随前臂、后发及围裙运动。",
        getTime:()=>sec, isPlaying:()=>playing
    });
    new ResizeObserver(resize).observe(stage);
    setPlaying(playing);
    window.printFrame = (seconds,width=canvas.width)=>{
        setPlaying(false);
        canvas.width=width;
        canvas.height=Math.round(width*2/3);
        gl.viewport(0,0,canvas.width,canvas.height);
        setTime(seconds);
        return canvas;
    };
    stage.dataset.ready="true";
}());
AtlasMaterialLoading.run(preparePrint.catch(playRecordedPrint));
