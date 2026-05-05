package main

import (
	"encoding/json"
	"net/http"
)

type loginRequest struct {
	Challenge string `json:"challenge"`
	Username  string `json:"username"`
	Password  string `json:"password"`
}

type consentRequest struct {
	Challenge string   `json:"challenge"`
	Scopes    []string `json:"scopes"`
}

type redirectResult struct {
	RedirectTo string `json:"redirect_to"`
}

func handleLogin(w http.ResponseWriter, r *http.Request) {
	var req loginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid request", http.StatusBadRequest)
		return
	}

	// 練習用の認証（user / password で固定）
	if req.Username != "user" || req.Password != "password" {
		http.Error(w, "invalid credentials", http.StatusUnauthorized)
		return
	}

	redirectTo, err := acceptLogin(req.Challenge, req.Username)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(redirectResult{RedirectTo: redirectTo})
}

func handleConsent(w http.ResponseWriter, r *http.Request) {
	var req consentRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid request", http.StatusBadRequest)
		return
	}

	if len(req.Scopes) == 0 {
		req.Scopes = []string{"openid", "offline"}
	}

	redirectTo, err := acceptConsent(req.Challenge, req.Scopes)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(redirectResult{RedirectTo: redirectTo})
}
