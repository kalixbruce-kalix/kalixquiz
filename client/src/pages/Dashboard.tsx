import { Redirect } from "wouter";

// The signed-in dashboard became the per-browser "My progress" page when
// accounts were removed. Kept so an old link does not land on "Not found".
export default function Dashboard() {
  return <Redirect to="/progress" />;
}
