// Starfield WebGL shader
const canvas = document.getElementById('stars')
const gl = canvas && canvas.getContext('webgl')

const vertSrc = `
  attribute vec2 position;
  void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

const fragSrc = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  uniform vec2 iResolution;
  uniform float iTime;

  vec3 hash(vec3 p) {
    p = vec3(dot(p, vec3(127.1, 311.7, 74.7)),
             dot(p, vec3(269.5, 183.3, 246.1)),
             dot(p, vec3(113.5, 271.9, 124.6)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }

  float noise(in vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(dot(hash(i + vec3(0.0, 0.0, 0.0)), f - vec3(0.0, 0.0, 0.0)),
                       dot(hash(i + vec3(1.0, 0.0, 0.0)), f - vec3(1.0, 0.0, 0.0)), u.x),
                   mix(dot(hash(i + vec3(0.0, 1.0, 0.0)), f - vec3(0.0, 1.0, 0.0)),
                       dot(hash(i + vec3(1.0, 1.0, 0.0)), f - vec3(1.0, 1.0, 0.0)), u.x), u.y),
               mix(mix(dot(hash(i + vec3(0.0, 0.0, 1.0)), f - vec3(0.0, 0.0, 1.0)),
                       dot(hash(i + vec3(1.0, 0.0, 1.0)), f - vec3(1.0, 0.0, 1.0)), u.x),
                   mix(dot(hash(i + vec3(0.0, 1.0, 1.0)), f - vec3(0.0, 1.0, 1.0)),
                       dot(hash(i + vec3(1.0, 1.0, 1.0)), f - vec3(1.0, 1.0, 1.0)), u.x), u.y), u.z);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / iResolution.xy;
    vec3 dir = normalize(vec3(uv * 2.0 - 1.0, 1.0));
    float stars = pow(clamp(noise(dir * 200.0), 0.0, 1.0), 8.0) * 200.0;
    stars *= mix(0.4, 1.4, noise(dir * 100.0 + vec3(iTime)));

    vec3 base = vec3(15.0, 16.0, 36.0) / 255.0;      // site background (#0f1024)
    vec3 tint = vec3(0.88, 0.84, 1.0);               // slightly lavender stars
    gl_FragColor = vec4(base + tint * stars, 1.0);
  }
`

function compile(type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader))
  }
  return shader
}

function start() {
  const program = gl.createProgram()
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertSrc))
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragSrc))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program))
  }
  gl.useProgram(program)

  const posLoc = gl.getAttribLocation(program, 'position')
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  )
  gl.enableVertexAttribArray(posLoc)
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

  const iResolution = gl.getUniformLocation(program, 'iResolution')
  const iTime = gl.getUniformLocation(program, 'iTime')

  function draw(time) {
    gl.uniform2f(iResolution, canvas.width, canvas.height)
    gl.uniform1f(iTime, time * 0.001)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }

  function resize() {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    draw(performance.now())
  }
  window.addEventListener('resize', resize)
  resize()

  // No twinkle animation for people who prefer reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const loop = (t) => {
    draw(t)
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}

if (gl) {
  try {
    start()
  } catch (e) {
    console.warn('Starfield disabled:', e)
  }
}
