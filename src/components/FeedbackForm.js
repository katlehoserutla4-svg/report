import React, { useState } from "react";
import { Form, Button, Card } from "react-bootstrap";
import "animate.css";

function FeedbackForm({ reportId, onFeedbackSubmitted }) {
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5001/api/reports/feedback/${reportId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedback }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Feedback submitted!");
        onFeedbackSubmitted(); // refresh table/dashboard
      } else alert(data.message);
    } catch (err) {
      console.error(err);
      alert("Error submitting feedback");
    }
  };

  return (
    <Card className="p-3 mb-3 animate__animated animate__fadeIn">
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-2">
          <Form.Label>Feedback</Form.Label>
          <Form.Control
            as="textarea"
            rows={2}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            required
          />
        </Form.Group>
        <Button type="submit" className="btn btn-success animate__animated animate__pulse">
          Submit Feedback
        </Button>
      </Form>
    </Card>
  );
}

export default FeedbackForm;
