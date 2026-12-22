const {spawnSync}=require("node:child_process");
for(const bin of (process.platform==="win32"?["py","python","python3"]:["python3","python"])){
  const r=spawnSync(bin,bin==="py"?["-3","build.py"]:["build.py"],{stdio:"inherit"});
  if(!r.error)process.exit(r.status??1);
}
throw Error("Install Python 3 to build this project.");
