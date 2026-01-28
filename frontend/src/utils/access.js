export function getRole() {
  const role = localStorage.getItem("role") || "";
  return {
    isOwner: role === "OWNER",
    isAccountant: role === "ACCOUNTANT",
    isViewer: role === "VIEWER",
  };
}
