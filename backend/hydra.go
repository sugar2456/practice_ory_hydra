package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
)

var hydraAdminURL = func() string {
	if url := os.Getenv("HYDRA_ADMIN_URL"); url != "" {
		return url
	}
	return "http://hydra:4445"
}()

type loginAcceptBody struct {
	Subject     string `json:"subject"`
	Remember    bool   `json:"remember"`
	RememberFor int    `json:"remember_for"`
}

type consentAcceptBody struct {
	GrantScope  []string `json:"grant_scope"`
	Remember    bool     `json:"remember"`
	RememberFor int      `json:"remember_for"`
}

type redirectResponse struct {
	RedirectTo string `json:"redirect_to"`
}

func acceptLogin(challenge, subject string) (string, error) {
	body := loginAcceptBody{Subject: subject}
	return hydraPut("/admin/oauth2/auth/requests/login/accept?login_challenge="+challenge, body)
}

func acceptConsent(challenge string, scopes []string) (string, error) {
	body := consentAcceptBody{GrantScope: scopes}
	return hydraPut("/admin/oauth2/auth/requests/consent/accept?consent_challenge="+challenge, body)
}

func hydraPut(path string, body any) (string, error) {
	b, err := json.Marshal(body)
	if err != nil {
		return "", err
	}
	req, err := http.NewRequest(http.MethodPut, hydraAdminURL+path, bytes.NewReader(b))
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		rb, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("hydra error %d: %s", resp.StatusCode, rb)
	}

	var result redirectResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return "", err
	}
	return result.RedirectTo, nil
}
