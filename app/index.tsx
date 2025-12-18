import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { router } from "expo-router";
import * as Linking from "expo-linking";
import { supabase } from "../src/lib/supabase";

export default function AuthScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  // Si ya hay sesión, mándalo directo a Home
  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        router.replace("/home");
      }
    };
    checkSession();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        router.replace("/home");
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const sendOtp = async () => {
    try {
      setLoading(true);

      // 👉 ESTE ES EL FIX CLAVE
      const redirectTo = Linking.createURL("/home");

      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: redirectTo,
        },
      });

      if (error) throw error;

      Alert.alert(
        "Correo enviado",
        "Abre el correo y toca el link para entrar a la app."
      );
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "No se pudo enviar el acceso");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: "center" }}>
      <Text style={{ fontSize: 28, fontWeight: "900", marginBottom: 6 }}>
        GRAN QUINIELA
      </Text>
      <Text style={{ opacity: 0.7, marginBottom: 16 }}>
        Entra con tu correo
      </Text>

      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="tu@correo.com"
        style={{
          borderWidth: 1,
          borderColor: "#ddd",
          padding: 14,
          borderRadius: 14,
          marginBottom: 12,
        }}
      />

      <Pressable
        onPress={sendOtp}
        disabled={!email.includes("@") || loading}
        style={{
          backgroundColor: "#111",
          padding: 14,
          borderRadius: 14,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white", fontWeight: "800" }}>
          {loading ? "Enviando..." : "Entrar"}
        </Text>
      </Pressable>
    </View>
  );
}
