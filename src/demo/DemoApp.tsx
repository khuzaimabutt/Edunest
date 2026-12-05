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
  const View = role ? views[role as keyof typeof views] : Overview;
  if (!View) return <Navigate to="/demo" replace />;
  return (
    <DemoShell>
      <View />
    </DemoShell>
  );
}
