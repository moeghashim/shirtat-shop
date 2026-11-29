// Page metadata streams into the body. The description audit only reads the head.
const LIFT_DESCRIPTION = `document.addEventListener("DOMContentLoaded",function(){document.querySelectorAll('meta[name="description"]').forEach(function(node){if(node.parentNode!==document.head)document.head.appendChild(node)})})`;

export function DescriptionInHead() {
  return (
    <script
      id="shirtat-description"
      // oxlint-disable-next-line react/no-danger -- static first-party script, no merchant text
      dangerouslySetInnerHTML={{ __html: LIFT_DESCRIPTION }}
    />
  );
}
