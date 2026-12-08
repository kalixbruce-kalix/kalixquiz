import { Redirect } from "wouter";

// Accounts were removed from Kalix Quiz Mania: a player just types a name.
// Kept so an old link does not land on "Not found".
export default function Signup() {
  return <Redirect to="/quiz" />;
}
