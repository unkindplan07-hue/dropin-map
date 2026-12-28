#!/bin/bash
# 로고 도구 준비: bash tools/logo/setup.sh <작업 폴더>. 이미 있으면 바로 끝남
set -e
W="$1"; [ -n "$W" ] || { echo "작업 폴더를 적어 주세요"; exit 1; }
mkdir -p "$W/py" "$W/model"
[ -d "$W/py/ncnn" ] || python3 -m pip install -q --target "$W/py" ncnn numpy pillow scipy opencv-python-headless
M=realesrgan-x4plus-anime
if [ ! -f "$W/model/$M.bin" ]; then
  curl -sfL -o "$W/model/m.zip" https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-ubuntu.zip
  python3 -I -c "import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]+'/m.zip');[open(sys.argv[1]+'/'+n,'wb').write(z.read('models/'+n)) for n in ('$M.bin','$M.param')]" "$W/model"
  rm "$W/model/m.zip"
fi
echo "fe01c269cfd10cdef8e018ab66ebe750cf79c7af4d1f9c16c737e1295229bacc  $W/model/$M.bin
2b8fb6e0ae4d2d85704ca08c119a2f5ea40add4f2ecd512eb7f4cd44b6127ed4  $W/model/$M.param" | sha256sum -c --quiet
echo 준비됨
