uniform float u_frequencyAvg;
uniform float u_bass;
uniform float u_time;
uniform float u_frequencyScale;
uniform float u_frequencyAvgScale;
uniform float u_noiseScale;
uniform float u_particleSizeMin;
uniform float u_particleSizeScale;
uniform bool u_applyNoise;
uniform float u_displacementScale;
uniform float u_particleDirection;
uniform float u_particleSpeed;
uniform float u_displacementDirection;

attribute float frequency;
attribute vec2 age;

varying float v_frequency;
varying vec2 v_age;

const float PI = 3.1415926535;
const float TAU = PI * 2.;

void main() {
  v_frequency = frequency;
  v_age = age;

  vec4 norm = vec4(normalize(position), 1.);

  float t = cnoise(
    vec4(
      position.xyz * 0.00025,
      u_bass + u_time * 0.01
    )
  ) * TAU;
  float p = cos(t) * PI;

  vec4 displacement = (norm -
    ((u_frequencyAvg * u_frequencyAvgScale) +
      (frequency * u_frequencyScale))) *
    u_displacementDirection;

  displacement += vec4(0., pow(1. + t, 2.) * .5, 0., 0.);

  
			// vx = lerp(vx, sin(p) * cos(t) * vw, 0.125)
			// vy = lerp(vy, sin(p) * sin(t) * vw, 0.125)
			// vz = lerp(vz, cos(p) * vw, 0.125)

  // vec4 newPosition = vec4(position, 1.) +
  //   (displacement * (u_displacementScale * .1)) +
  //   ((age.x / age.y) * (u_particleSpeed * .1) * u_particleDirection);
  

  vec4 newPosition = vec4(
    position.x,
    position.y + (u_bass * sin(p) * sin(t) * length(displacement) * 20.),
    position.z,
    1.
  );

  vec4 mvPosition = modelViewMatrix * newPosition;

  float size = 200. + u_particleSizeMin +
    (u_particleSizeScale * 6.);

  gl_PointSize = size * (size / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}
