import "./Stepper.css";

const DEFAULT_STEPS = ["Basic Info", "Photos", "Location", "Submit"];

/**
 * Props:
 * - steps: string[] — labels for each step.
 * - currentStep: 1-indexed step number that's active.
 * - onStepClick(step): optional — allow jumping back to a completed step.
 */
export default function Stepper({ steps = DEFAULT_STEPS, currentStep = 1, onStepClick }) {
  return (
    <ol className="stepper" aria-label="Listing creation progress">
      {steps.map((label, i) => {
        const step = i + 1;
        const state = step < currentStep ? "done" : step === currentStep ? "active" : "upcoming";
        const clickable = onStepClick && step <= currentStep;

        return (
          <li key={label} className={`stepper-item stepper-${state}`}>
            <button
              type="button"
              className="stepper-node"
              disabled={!clickable}
              onClick={() => clickable && onStepClick(step)}
              aria-current={state === "active" ? "step" : undefined}
            >
              {state === "done" ? <CheckIcon /> : step}
            </button>
            <span className="stepper-label">{label}</span>
            {step < steps.length && <span className="stepper-connector" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
      <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
