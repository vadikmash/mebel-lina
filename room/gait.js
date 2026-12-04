const jumpHeight = 1.06;
const gravity = 24;
const takeoffSpeed = Math.sqrt(2 * gravity * jumpHeight);

export function createGait() {
  let phase = 0;
  let strength = 0;
  let height = 0;
  let verticalSpeed = 0;
  let landingTime = Infinity;
  let gaitOffset = 0;
  let grounded = true;

  return {
    reset(floor = 0) {
      phase = strength = verticalSpeed = gaitOffset = 0;
      height = floor;
      landingTime = Infinity;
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
        height += verticalSpeed * dt - .5 * gravity * dt * dt;
        verticalSpeed -= gravity * dt;
        if (height > clearance) {
          height = clearance;
          verticalSpeed = Math.min(0, verticalSpeed);
        }
        if (height <= floor && verticalSpeed <= 0) {
          // Start the landing response at contact, including the remainder of this step.
          const contactSpeed = Math.sqrt(Math.max(0, verticalSpeed ** 2 - 2 * gravity * (floor - height)));
          landingTime = Math.max(0, (-verticalSpeed - contactSpeed) / gravity);
          height = floor;
          verticalSpeed = 0;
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
      if (impact !== 'land') landingTime += dt;
      const landingPhase = landingTime / .055;
      const landing = landingPhase < 12 ? landingPhase * Math.exp(1 - landingPhase) : 0;
      return {
        height,
        airborne: !grounded,
        bob: -Math.cos(angle * 2) * gaitOffset * (sprinting ? .033 : .022),
        sway: sway * .016,
        roll: sway * .012,
        landing: landing * .025,
        impact
      };
    }
  };
}
