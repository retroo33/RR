#!/bin/bash
# usage: look.sh <scene> <outsheet.jpg> <cols> t1,t2,...   -> renders stills + contact sheet
export NODE_PATH=$(npm root -g); D=/tmp/claude-0/look_$1; rm -rf $D; cd "$(dirname "$0")/.."
node qa/render.js $1 frames $D $4 && python3 qa/sheet.py $2 $3 $(ls $D/*.jpg)
