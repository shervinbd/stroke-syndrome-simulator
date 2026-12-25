#!/bin/sh
# Fetch the face model (ICT FaceKit, MIT) and the body model (MakeHuman base mesh, CC0) into dl/.
set -e
mkdir -p dl && cd dl
[ -d ict ] || git clone --depth 1 https://github.com/ICT-VGL/ICT-FaceKit ict
if [ ! -d mh ]; then
  git clone --depth 1 --filter=blob:none --sparse https://github.com/makehumancommunity/makehuman mh
  (cd mh && git sparse-checkout set makehuman/data/3dobjs makehuman/data/rigs makehuman/data/targets/macrodetails)
fi
