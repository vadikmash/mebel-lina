const jumpHeight = 1.14;
const riseTime = .32;
const fallTime = .24;
const takeoffSpeed = 2 * jumpHeight / riseTime;
const riseGravity = takeoffSpeed / riseTime;
const fallGravity = 2 * jumpHeight / (fallTime * fallTime);

export function createGait() {
  let phase = 0;
  let strength = 0;
  let height = 0;
  let verticalSpeed = 0;
  let landing = 0;
  let gaitOffset = 0;
  let grounded = true;

  return {
    reset() {
      phase = strength = height = verticalSpeed = landing = gaitOffset = 0;
      grounded = true;
    },
    jump() {
      if (!grounded) return false;
      verticalSpeed = takeoffSpeed;
      grounded = false;
      return true;
    },
    tick(dt, distance, sprinting, clearance = Infinity, floor = 0) {
      let impact = null;
      const airborne = !grounded || height > floor;
      if (airborne) {
        // Split the frame at the apex so its timing is independent of the frame rate.
        const rising = Math.min(dt, Math.max(verticalSpeed, 0) / riseGravity);
        height += verticalSpeed * rising - .5 * riseGravity * rising * rising;
        verticalSpeed -= riseGravity * rising;
        const falling = dt - rising;
        height += verticalSpeed * falling - .5 * fallGravity * falling * falling;
        verticalSpeed -= fallGravity * falling;
        if (height > clearance) {
          height = clearance;
          verticalSpeed = Math.min(0, verticalSpeed);
        }
        if (height <= floor && verticalSpeed <= 0) {
          height = floor;
          verticalSpeed = 0;
          landing = 1;
          impact = 'land';
        }
      } else {
        height = floor;
      }
      grounded = height <= floor && verticalSpeed <= 0;

      if (!airborne && distance > 0) {
        // Advance the gait only when the collision solver actually moved us.
        const previousStep = Math.floor(phase);
        phase += distance / (sprinting ? .75 : .59);
        if (Math.floor(phase) !== previousStep) impact = 'step';
      }

      const speed = dt > 0 ? distance / dt : 0;
      const target = airborne ? 0 : Math.min(1, speed / 1.38);
      strength += (target - strength) * (1 - Math.exp(-dt * 13));
      gaitOffset += (strength - gaitOffset) * (1 - Math.exp(-dt * 18));
      const angle = phase * Math.PI;
      const sway = Math.sin(angle) * gaitOffset;
      if (impact !== 'land') landing *= Math.exp(-dt * 15);
      return {
        height,
        airborne: !grounded,
        bob: -Math.cos(angle * 2) * gaitOffset * (sprinting ? .033 : .022),
        sway: sway * .016,
        roll: sway * .012,
        landing: landing * .041,
        impact
      };
    }
  };
}
