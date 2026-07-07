"use client";

import { signIn } from "next-auth/react";
import { Button, type ButtonProps } from "@/components/ui/button";

export function GoogleSignInButton({ onClick, ...props }: ButtonProps) {
  return (
    <Button
      onClick={(e) => {
        onClick?.(e);
        signIn("google");
      }}
      {...props}
    />
  );
}
