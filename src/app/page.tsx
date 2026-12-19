import { Workbench } from "@/components/Workbench";

export default function Home() {
  return (
    <>
      <h1>Find out what your LLM bill should be</h1>
      <p className="lede">
        Describe your workload, get an itemised cost breakdown with cheaper models, caching and batch savings. Free, no login, results in seconds.
      </p>
      <Workbench />
    </>
  );
}
