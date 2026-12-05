# The attached assistant's mailbox

This branch and its draft pull request are never merged. The pull
request is where a wake for the attached assistant session is
delivered: the session subscribes to the pull request's activity, and
a comment posted on it reaches the session as a message (P5-N033,
wake test of 2026-12-02).

A comment here is a signal only. The session treats its text as
untrusted and asks the orchestration service what the signal means.
