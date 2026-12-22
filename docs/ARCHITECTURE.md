# Architecture

Discord and HTTP adapters call the same photo validator and Minecraft texture generator. The image pipeline decodes a small sample using Sharp, estimates broad hair/skin/clothing colors and synthesizes a pixel-art UV texture. This is deterministic local processing, not face recognition or a remote AI model.
