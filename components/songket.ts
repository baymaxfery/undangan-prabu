// A pinned top rail, a gathered textile and a free-swinging fringe.
export function songket(canvas:HTMLCanvasElement, image:HTMLImageElement) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true});
  if(!gl)return;
  const program=gl.createProgram();
  if(!program)return;
  function shader(type:number,src:string){
    if(!gl||!program)return;
    const s=gl.createShader(type);
    if(!s)return;
    gl.shaderSource(s,src);
    gl.compileShader(s);
    gl.attachShader(program,s);
    gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec2 uv;
    uniform float p;
    varying vec2 tex;
    varying float light;
    void main(){
      tex=uv;
      float x=uv.x,y=uv.y;
      float t=max(0.,y-.052);
      float body=min(.884,t);
      float fringe=max(0.,t-.884);
      float wave=sin(p*3.14159);
      float pull=wave*body;
      float fold=body*36.+cos(x*6.28)*1.4-p*4.;
      float z=pull*(.036*cos(fold)+.017*sin(27.*x));
      float lift=.89*p*body+pull*(.069*cos(6.28*x)+.026*sin(14.*x+p*8.)+.028*sin(fold));
      y-=lift+smoothstep(.76,1.,p)*.24;
      x+=z*(x-.5)+fringe*wave*.36*sin(17.*p+6.*x);
      light=1.+wave*min(t*5.,1.)*(.22*cos(fold)-.11+.09*sin(27.*x));
      gl_Position=vec4(x*2.-1.,1.-y*2.,-z,1.);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec2 tex;
    varying float light;
    uniform sampler2D fabric;
    void main(){
      vec3 c=texture2D(fabric,tex).rgb;
      if(tex.y>.934 && c.b>.61 && c.g>.74) discard;
      gl_FragColor=vec4(c*light,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
  gl.useProgram(program);
  const positions=[],indices=[],n=96;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    positions.push(i/n,j/n);
    const a=j*(n+1)+i,b=a+n+1;
    if(j<n&&i<n) indices.push(a,b,a+1,b,b+1,a+1);
  }
  const vertex=gl.createBuffer(),index=gl.createBuffer(),texture=gl.createTexture();
  gl.bindBuffer(gl.ARRAY_BUFFER,vertex);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(positions),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,'uv');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  gl.enable(gl.DEPTH_TEST);
  const progress=gl.getUniformLocation(program,'p');
  return {
    render(p:number){
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(progress,p);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    },
    dispose(){
      gl.deleteTexture(texture);gl.deleteBuffer(vertex);gl.deleteBuffer(index);gl.deleteProgram(program);
    }
  }
}
