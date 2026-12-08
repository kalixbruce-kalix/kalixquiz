import { Route, Switch } from "wouter";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Quiz from "./pages/Quiz";
import Result from "./pages/Result";
import Progress from "./pages/Progress";

// Kalix Quiz Mania routes. There are no accounts, so every route is public:
// a player types a name and picks a class on /login, then starts a test.
// /result/:id and /progress read back only the rows this browser created
// (keyed by its anonymous player key).
export default function App() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/quiz" component={Quiz} />
      <Route path="/progress" component={Progress} />
      <Route path="/result/:id" component={Result} />
      <Route>{() => <div className="p-8">Not found</div>}</Route>
    </Switch>
  );
}
