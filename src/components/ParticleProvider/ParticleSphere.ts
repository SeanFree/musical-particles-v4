import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import {
  atan,
  cos,
  PI,
  pow,
  sin,
  sqrt,
  tan,
  TAU,
  rand,
  randRange,
  clamp,
  norm,
  Attributes,
} from '@/utils'
import type { AnalyserReader } from './AnalyserReader'

import cNoiseLibShader from '@/shaders/cnoise.glsl?raw'
import vertexShader from '@/shaders/particle-sphere.vert?raw'
import fragmentShader from '@/shaders/particle-sphere.frag?raw'

export type ParticleSpherePositioning =
  | 'random'
  | 'net'
  | 'banded'
  | 'swirl'
  | 'ring'
  | 'ring2'
  | 'ribbons'

export type ParticleSphereOptions = {
  fov: number
  particleTexture: string
  positioning: ParticleSpherePositioning
  particleDirection: number
  particleSpeed: number
  spawnRadius: number
  spawnSpread: number
  bassRotation: number
  midRotation: number
  trebleRotation: number
  hueRange: number
  particleLifeMin: number
  particleLifeMax: number
  particleSizeMin: number
  particleSizeScale: number
  applyNoise: number
  noiseScale: number
  displacementScale: number
  displacementDirection: number
  frequencyScale: number
  frequencyAvgScale: number
}

export class ParticleSphere {
  private el: HTMLCanvasElement
  private reader: AnalyserReader
  private vertexShader: string
  private fragmentShader: string
  private uniforms: Record<string, { value: boolean | number | THREE.Texture }>
  private options: ParticleSphereOptions
  private textureLoader: THREE.TextureLoader
  private renderer?: THREE.WebGLRenderer
  private scene?: THREE.Scene
  private camera?: THREE.PerspectiveCamera
  private controls?: OrbitControls
  private timer?: THREE.Timer
  private currentTexture?: THREE.Texture
  private mesh?: THREE.Points
  private material?: THREE.Material
  private geometry?: THREE.BufferGeometry
  private particleCount: number
  private positions?: Attributes
  private frequencyValues?: Attributes
  private ages?: Attributes
  private frame: number = -1
  private _run?: () => void

  constructor(
    el: HTMLCanvasElement,
    reader: AnalyserReader,
    options: ParticleSphereOptions,
  ) {
    this.el = el
    this.reader = reader
    this.options = options
    this.vertexShader = cNoiseLibShader + vertexShader
    this.fragmentShader = fragmentShader
    this.textureLoader = new THREE.TextureLoader()
    this.uniforms = {}
    this.particleCount = this.reader.binCount * 4

    this.setup()
  }
  setUniform(name: string, value: number) {
    this.uniforms[name].value = value
  }
  setOption(
    name: keyof ParticleSphereOptions,
    value: string | number | boolean,
  ) {
    // @ts-expect-error
    this.options[name] = value as ParticleSphereOptions[typeof name]

    switch (name) {
      case 'fov':
        this.camera!.fov = value as number
        this.camera!.updateProjectionMatrix()
        break
      case 'particleTexture':
        this.loadTexture(value as string)
        break
      default:
        break
    }
  }
  async setup() {
    this._run = this.run.bind(this)
    this.timer = new THREE.Timer()

    this.scene = new THREE.Scene()

    this.createRenderer()
    this.createCamera()
    this.createParticles()
    await this.createMesh()

    this.resize()
    window.addEventListener('resize', this.resize.bind(this))

    this.run()
  }
  createCamera() {
    this.camera = new THREE.PerspectiveCamera(
      this.options.fov,
      this.el.width / this.el.height,
      0.1,
      100000,
    )
    this.camera.position.z = 400

    this.controls = new OrbitControls(this.camera!, this.renderer!.domElement)
  }
  createRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      canvas: this.el,
    })
    this.renderer.setClearColor(0x000000)
  }
  createParticles() {
    this.positions = new Attributes(this.particleCount, ['x', 'y', 'z'])
    this.frequencyValues = new Attributes(this.particleCount, ['f'])
    this.ages = new Attributes(this.particleCount, ['age', 'life'])
  }
  createPosition(i: number): [number, number, number] {
    let r, p, t, td, x, y, z

    r = this.options.spawnRadius + randRange(0.5 * this.options.spawnSpread)

    switch (this.options.positioning) {
      case 'random':
        ;((t = rand(TAU)),
          (z = randRange(1)),
          (p = sqrt(1 - z * z)),
          (x = r * p * cos(t)),
          (y = r * p * sin(t)))
        break
      case 'net':
        ;((t = (i / this.particleCount) * TAU),
          (td = i * 0.01),
          (z = sin(td)),
          (p = sqrt(1 - z * z)),
          (x = r * p * cos(t + td)),
          (y = r * p * sin(t + td)))
        break
      case 'banded':
        ;((t = (i / this.particleCount) * TAU),
          (td = i * 0.01),
          (z = sin(td)),
          (p = sqrt(1 - z * z)),
          (x = r * p * cos(t)),
          (y = r * p * sin(t)))
        break
      case 'swirl':
        ;((t = (i / this.particleCount) * TAU),
          (td = tan(t * 16)),
          (z = atan(td)),
          (p = sqrt(1 - z * z)),
          (x = r * p * cos(t + td)),
          (y = r * p * sin(t + td)))
        break
      case 'ring':
        ;((t = (i / this.particleCount) * TAU),
          (td = i * 0.05),
          (z = cos(td) * sin(td)),
          (p = sqrt(1 - z * z)),
          (x = r * p * cos(t)),
          (y = r * p * sin(t)))
        break
      case 'ring2':
        ;((t = (i / this.particleCount) * TAU),
          (td = i * 0.02),
          (z = cos(td) * sin(td)),
          (p = sqrt(1 - z * z)),
          (x = r * p * cos(t + td)),
          (y = r * p * sin(t + td)))
        break
      case 'ribbons':
        ;((t = (i / this.particleCount) * TAU),
          (td = sin(2 * t * cos(6 * t))),
          (z = cos(4 * t * sin(3 * t))),
          (p = sqrt(1 - z * z)),
          (x = r * p * cos(t + td)),
          (y = r * p * sin(t + td)))
        break
      default:
        break
    }

    z! *= r

    return [x!, y!, z!]
  }
  createAge() {
    let age, life

    age = 0
    life =
      clamp(
        rand(this.options.particleLifeMax - this.options.particleLifeMin) +
          this.options.particleLifeMin,
        0,
        this.options.particleLifeMax,
      ) | 0

    return [age, life]
  }
  async createMesh() {
    const self = this

    await this.loadTexture(this.options.particleTexture)

    this.uniforms = {
      u_bass: { value: 0 },
      u_mid: { value: 0 },
      u_treble: { value: 0 },
      u_frequencyAvg: { value: 0 },
      u_time: { value: 0.0 },
      get u_frequencyScale() {
        return { value: self.options.frequencyScale }
      },
      get u_frequencyAvgScale() {
        return { value: self.options.frequencyAvgScale }
      },
      get u_hueRange() {
        return { value: self.options.hueRange }
      },
      get u_hueStart() {
        return { value: 0.2 }
      },
      get u_noiseScale() {
        return { value: self.options.noiseScale }
      },
      get u_texture() {
        return { value: self.currentTexture! }
      },
      get u_particleSizeMin() {
        return { value: self.options.particleSizeMin }
      },
      get u_particleSizeScale() {
        return { value: self.options.particleSizeScale }
      },
      get u_applyNoise() {
        return { value: self.options.applyNoise }
      },
      get u_displacementScale() {
        return { value: self.options.displacementScale }
      },
      get u_particleDirection() {
        return { value: self.options.particleDirection }
      },
      get u_particleSpeed() {
        return { value: self.options.particleSpeed }
      },
      get u_displacementDirection() {
        return { value: self.options.displacementDirection }
      },
    }

    this.material = new THREE.ShaderMaterial({
      vertexShader: this.vertexShader,
      fragmentShader: this.fragmentShader,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      uniforms: this.uniforms,
    })
    this.geometry = new THREE.BufferGeometry()

    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(this.positions!.values, this.positions!.spread),
    )
    this.geometry.setAttribute(
      'frequency',
      new THREE.BufferAttribute(
        this.frequencyValues!.values,
        this.frequencyValues!.spread,
      ),
    )
    this.geometry.setAttribute(
      'age',
      new THREE.BufferAttribute(this.ages!.values, this.ages!.spread),
    )

    this.mesh = new THREE.Points(this.geometry, this.material!)
    this.mesh!.frustumCulled = false
    this.mesh!.rotation.x = 0.15 * PI

    this.camera!.lookAt(this.mesh!.position)

    this.scene!.add(this.mesh)
  }
  async loadTexture(name: string) {
    const tex = await import(`@/assets/${name}.png`)
    this.currentTexture = this.textureLoader.load(tex.default)
  }
  resize() {
    this.el.width = window.innerWidth
    this.el.height = window.innerHeight

    this.camera!.aspect = window.innerWidth / window.innerHeight
    this.camera!.updateProjectionMatrix()

    this.renderer!.setSize(window.innerWidth, window.innerHeight)
    this.renderer!.setPixelRatio(window.devicePixelRatio)
  }
  resetParticle(i: number) {
    this.positions!.set(this.createPosition(i)!, i * this.positions!.spread)
    this.ages!.set(this.createAge(), i * this.ages!.spread)
  }
  updateParticles() {
    let i, fv, age, life

    for (i = 0; i < this.particleCount; i++) {
      ;[age, life] = this.ages!.get(i * this.ages!.spread)

      if (age > life) {
        this.resetParticle(i)
      } else {
        fv = norm(this.reader.freqDomain![(i / 24) | 0], 0, 255)

        this.frequencyValues!.set([fv], i * this.frequencyValues!.spread)
        this.ages!.set([++age], i * this.ages!.spread)
      }
    }
  }
  sortPositions() {
    // https://github.com/mrdoob/three.js/blob/master/examples/webgl_custom_attributes_points2.html#L166
    let vector = new THREE.Vector3()
    let matrix = new THREE.Matrix4()

    matrix.multiplyMatrices(
      this.camera!.projectionMatrix,
      this.camera!.matrixWorldInverse,
    )
    matrix.multiply(this.mesh!.matrixWorld)

    let index = this.geometry!.getIndex()
    let positions = this.geometry!.getAttribute('position').array
    let length = positions.length / 3

    if (index === null) {
      let i = 0
      let array = new Uint16Array(Array.from({ length }, () => i++))

      index = new THREE.BufferAttribute(array, 1)

      this.geometry!.setIndex(index)
    }

    let sortArray = []

    for (let i = 0; i < length; i++) {
      vector.fromArray(positions, i * 3)
      vector.applyMatrix4(matrix)

      sortArray.push([vector.z, i])
    }

    sortArray.sort((a, b) => b[0] - a[0])

    let indices = index.array

    for (let i = 0; i < length; i++) {
      indices[i] = sortArray[i][1]
    }

    this.geometry!.index!.needsUpdate = true
  }
  run() {
    this.frame = window.requestAnimationFrame(this._run!)

    try {
      this.reader.update()

      const _bass = this.reader.bass / 255
      const _mid = this.reader.mid / 255
      const _treb = this.reader.treble / 255

      this.mesh!.rotation.x +=
        (pow(2 * _mid, 2) + 0.0001) * (this.options.midRotation * 0.01)
      this.mesh!.rotation.y +=
        (pow(2 * _bass, 2) + 0.0001) * (this.options.bassRotation * 0.01)
      this.mesh!.rotation.z +=
        (pow(2 * _treb, 2) + 0.0001) * (this.options.trebleRotation * 0.01)

      this.uniforms.u_bass.value = _bass
      this.uniforms.u_mid.value = _mid
      this.uniforms.u_treble.value = _treb
      this.uniforms.u_frequencyAvg.value =
        norm(this.reader.frequencyAvg, 0, 255) || 0
      // this.uniforms.u_time.value = this.clock.getElapsedTime()
      ;(this.uniforms.u_time.value as number) +=
        this.uniforms.u_treble.value * 0.03 + 0.001

      this.geometry!.attributes.position.needsUpdate = true
      this.geometry!.attributes.frequency.needsUpdate = true
      this.geometry!.attributes.age.needsUpdate = true

      this.updateParticles()
      this.sortPositions()

      this.renderer!.render(this.scene!, this.camera!)
    } catch (e) {
      this.stop()
      console.error(e)
    }
  }
  stop = () => {
    window.cancelAnimationFrame(this.frame)
  }
}
