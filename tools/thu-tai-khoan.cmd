@echo off
title Bunny - ban thu tai khoan
py -3 "%~dp0tai-khoan.py" %*
if errorlevel 1 pause
