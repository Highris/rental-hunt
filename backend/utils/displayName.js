/**
 * The name to show for a user. New accounts start with an empty name,
 * so we fall back to a simple word like "Tenant" or "Property Owner".
 */
function displayName(user, fallback = "Rental Hunt User") {
  const name = user?.fullName?.trim();
  return name || fallback;
}

module.exports = { displayName };