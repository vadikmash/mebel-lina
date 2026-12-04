const gravity = 11.6;
const takeoffSpeed = 2.82;

export function createGait() {
  let phase = 0;
  let strength = 0;
  let height = 0;
  let verticalSpeed = 0;
  let landing = 0;
  let gaitOffset = 0;

  return {
    reset() {
      phase = strength = height = verticalSpeed = landing = gaitOffset = 0;
    },
    jump() {
      if (height > 0 || verticalSpeed > 0) return false;
      verticalSpeed = takeoffSpeed;
      return true;
    },
    tick(dt, distance, sprinting, clearance = Infinity) {
      let impact = null;
      const airborne = height > 0 || verticalSpeed > 0;
      if (airborne) {
        height += verticalSpeed * dt - .5 * gravity * dt * dt;
        verticalSpeed -= gravity * dt;
        if (height > clearance) {
          height = clearance;
          verticalSpeed = Math.min(0, verticalSpeed);
        }
        if (height <= 0 && verticalSpeed <= 0) {
          height = verticalSpeed = 0;
          landing = 1;
          impact = 'land';
        }
      }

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
        airborne: height > 0 || verticalSpeed > 0,
        bob: -Math.cos(angle * 2) * gaitOffset * (sprinting ? .033 : .022),
        sway: sway * .016,
        roll: sway * .012,
        landing: landing * .041,
        impact
      };
    }
  };
}
