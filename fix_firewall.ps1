Write-Host "Adding Firewall Rule for Port 3000..."
New-NetFirewallRule -DisplayName "Allow SmartWeather Backend" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
Write-Host "Done! Port 3000 is now open."
Read-Host "Press Enter to exit"
