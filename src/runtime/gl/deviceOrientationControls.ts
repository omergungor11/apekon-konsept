// @ts-nocheck
/**
 * gl/deviceOrientationControls — three.js DeviceOrientationControls (removed from three r134), as the bundle
 * inlines it (bundle `Q8`, L38270–38338).
 */
import { EventDispatcher, Euler, MathUtils, Quaternion, Vector3 } from "three";

const zee = new Vector3(0, 0, 1); // K8
const euler = new Euler(); // ZM
const q0 = new Quaternion(); // j8
const q1 = new Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)); // J8
const changeEvent = { type: "change" }; // Z8

/** bundle `Q8` */
export class DeviceOrientationControls extends EventDispatcher {
  constructor(object) {
    super();
    if (window.isSecureContext === false)
      console.error("THREE.DeviceOrientationControls: DeviceOrientationEvent is only available in secure contexts (https)");
    const scope = this;
    const EPS = 1e-6;
    const lastQuaternion = new Quaternion();
    this.object = object;
    this.object.rotation.reorder("YXZ");
    this.enabled = true;
    this.deviceOrientation = {};
    this.screenOrientation = 0;
    this.alphaOffset = 0;
    const onDeviceOrientationChangeEvent = function (event) {
      scope.deviceOrientation = event;
    };
    const onScreenOrientationChangeEvent = function () {
      scope.screenOrientation = window.orientation || 0;
    };
    const setObjectQuaternion = function (quaternion, alpha, beta, gamma, orient) {
      euler.set(beta, alpha, -gamma, "YXZ");
      quaternion.setFromEuler(euler);
      quaternion.multiply(q1);
      quaternion.multiply(q0.setFromAxisAngle(zee, -orient));
    };
    this.connect = function () {
      onScreenOrientationChangeEvent();
      if (window.DeviceOrientationEvent !== undefined && typeof window.DeviceOrientationEvent.requestPermission == "function")
        window.DeviceOrientationEvent.requestPermission()
          .then(function (response) {
            if (response === "granted") {
              window.addEventListener("orientationchange", onScreenOrientationChangeEvent);
              window.addEventListener("deviceorientation", onDeviceOrientationChangeEvent);
            }
          })
          .catch(function (error) {
            console.error("THREE.DeviceOrientationControls: Unable to use DeviceOrientation API:", error);
          });
      else {
        window.addEventListener("orientationchange", onScreenOrientationChangeEvent);
        window.addEventListener("deviceorientation", onDeviceOrientationChangeEvent);
      }
      scope.enabled = true;
    };
    this.listen = function () {
      window.removeEventListener("orientationchange", onScreenOrientationChangeEvent);
      window.removeEventListener("deviceorientation", onDeviceOrientationChangeEvent);
      onScreenOrientationChangeEvent();
      window.addEventListener("orientationchange", onScreenOrientationChangeEvent);
      window.addEventListener("deviceorientation", onDeviceOrientationChangeEvent);
    };
    this.disconnect = function () {
      window.removeEventListener("orientationchange", onScreenOrientationChangeEvent);
      window.removeEventListener("deviceorientation", onDeviceOrientationChangeEvent);
      scope.enabled = false;
    };
    this.update = function () {
      if (scope.enabled === false) return;
      const device = scope.deviceOrientation;
      if (device) {
        const alpha = device.alpha ? MathUtils.degToRad(device.alpha) + scope.alphaOffset : 0;
        const beta = device.beta ? MathUtils.degToRad(device.beta) : 0;
        const gamma = device.gamma ? MathUtils.degToRad(device.gamma) : 0;
        const orient = scope.screenOrientation ? MathUtils.degToRad(scope.screenOrientation) : 0;
        setObjectQuaternion(scope.object.quaternion, alpha, beta, gamma, orient);
        if (8 * (1 - lastQuaternion.dot(scope.object.quaternion)) > EPS) {
          lastQuaternion.copy(scope.object.quaternion);
          scope.dispatchEvent(changeEvent);
        }
      }
    };
    this.dispose = function () {
      scope.disconnect();
    };
    this.connect();
  }
}
