import { Navigate, useParams } from "react-router-dom";
import { DemoShell } from "./DemoShell";
import { Overview, ParentView, PrincipalView, StudentView, TeacherView } from "./views";

const views = {
  student: StudentView,
  teacher: TeacherView,
  parent: ParentView,
  principal: PrincipalView,
};

export default function DemoApp() {
  const { role } = useParams();
  // The school's principal is the best first view for someone judging the product.
  if (!role) return <Navigate to="/demo/principal" replace />;
  const View = role === "overview" ? Overview : views[role as keyof typeof views];
  if (!View) return <Navigate to="/demo/principal" replace />;
  return (
    <DemoShell>
      <View />
    </DemoShell>
  );
}
