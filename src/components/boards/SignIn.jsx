'use client';
// Sign in. Ported from the prototype; edit freely.
/* eslint-disable */
import React from 'react';
import { DCLogic, T, A, B, L, R, P } from '@/lib/dc';
import { coop } from '@/lib/data';
import DcLink from '@/components/DcLink';
import { useRouter } from 'next/navigation';
import { newcomer, signInAs } from '@/lib/store';


class Component extends DCLogic {
constructor(p) { super(p); this.state = { forgot: false }; }
renderVals() { return { forgot: this.state.forgot, reset: () => this.setState({ forgot: true }) }; }
// The sample account is the Carters'. A family that joined in this browser signs in with the email they gave.
signIn = (e) => {
e.preventDefault();
const email = new FormData(e.currentTarget).get('email').trim().toLowerCase(), joined = newcomer();
signInAs(joined && joined.family.some(p => p.email.toLowerCase() === email) ? 'new' : 'carter');
this.props.router.push('/');
};
}

class SignIn extends Component {
  render() {
    const vals = this.renderVals() || {};
    const { forgot, reset } = vals;
    return (
      <div className="b-SignIn" style={{ display: 'contents' }}>
      <div style={{ minHeight: "100vh", background: "#f3f4f7", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px", boxSizing: "border-box" }}>
        <main className="card" style={{ width: "100%", maxWidth: "420px", padding: "40px" }}>
          <span style={{ width: "40px", height: "40px", borderRadius: "10px", background: "#171a33", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: "700" }}>{"CG"}</span>{" "}
          <h1 style={{ marginTop: "24px", fontSize: "26px", fontWeight: "500", letterSpacing: "-0.015em" }}>{"Sign in to Cedar Grove Co-op"}</h1>{" "}
          <p className="muted" style={{ marginTop: "6px", fontSize: "15px" }}>{"Parent portal for classes, shifts and payments."}</p>{" "}
          {forgot ? (<>
            <p style={{ marginTop: "24px", padding: "14px 16px", borderRadius: "12px", background: "#eef0fd", fontSize: "14px", color: "#2f3aa0" }}>{"We sent a reset link to your email. It works for 30 minutes."}</p></>) : null}{" "}
          <DcLink href={"/"} onClick={() => signInAs('carter')} className="btn" style={{ width: "100%", minHeight: "52px", marginTop: "24px", fontSize: "15px", fontWeight: "600", borderColor: "#c9ced8", textDecoration: "none" }}>{"Continue with Google"}</DcLink>{" "}
          <div aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "20px", fontSize: "13px", color: "#5f6474" }}>
            <span style={{ flex: "1", height: "1px", background: "#e3e5eb" }}></span>{"or use your email"}
            <span style={{ flex: "1", height: "1px", background: "#e3e5eb" }}></span></div>{" "}
          <form onSubmit={this.signIn}>
          <label className="field" style={{ marginTop: "16px" }}>{"Email"}
            <input className="input" type="email" name="email" required defaultValue={coop.family.parents[0].email} autoComplete="username" /></label>{" "}
          <label className="field" style={{ marginTop: "16px" }}>{"Password"}
            <input className="input" type="password" required defaultValue={"sample-password"} autoComplete="current-password" /></label>{" "}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px", fontSize: "14px" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input type="checkbox" defaultChecked={true} style={{ width: "18px", height: "18px", accentColor: "#5266eb" }} />{"Keep me signed in"}</label>{" "}
            <button type="button" onClick={reset} style={{ border: "none", background: "none", padding: "0", font: "600 14px Inter, sans-serif", color: "#4555d9", cursor: "pointer" }}>{"Forgot password?"}</button></div>{" "}
          <button type="submit" className="btn btn-primary" style={{ width: "100%", minHeight: "52px", marginTop: "24px", fontSize: "16px" }}>{"Sign in"}</button></form>{" "}
          <p className="muted" style={{ marginTop: "20px", fontSize: "14px", textAlign: "center" }}>{"New to Cedar Grove? "}
            <DcLink href={"/join"} className="link">{"Join as a new family"}</DcLink>{" or "}
            <DcLink href={"/events?event=tour"} className="link">{"book a tour"}</DcLink></p></main></div>
      </div>
    );
  }
}

export default function SignInPage() {
  return <SignIn router={useRouter()} />;
}
