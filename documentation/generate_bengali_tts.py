#!/usr/bin/env python3
"""
Google TTS Bengali Audio Generator
Creates high-quality Bengali MP3 with natural human-like voice
"""

import os
import sys
from gtts import gTTS
from pydub import AudioSegment
import time
from datetime import datetime

class BengaliTTSGenerator:
    def __init__(self):
        self.language = 'bn'  # Bengali language code
        self.output_dir = 'home/sahon/zombie/documentation'
        self.script_file = 'home/sahon/zombie/documentation/tts_script_bengali_enhanced.txt'
        self.output_file = 'zombie_project_overview_bengali_natural.mp3'
        
    def read_script(self):
        """Read the enhanced Bengali script"""
        try:
            with open(self.script_file, 'r', encoding='utf-8') as f:
                script = f.read()
            return script.strip()
        except Exception as e:
            print(f"Error reading script: {e}")
            return None
    
    def generate_tts_audio(self, text):
        """Generate TTS audio using Google TTS"""
        try:
            print("🎤 Generating Bengali TTS audio with Google TTS...")
            
            # Create gTTS object with Bengali language
            tts = gTTS(text=text, lang=self.language, slow=False)
            
            # Save as temporary MP3 file
            temp_file = os.path.join(self.output_dir, 'temp_bengali_tts.mp3')
            tts.save(temp_file)
            
            print(f"✅ TTS audio generated: {temp_file}")
            return temp_file
            
        except Exception as e:
            print(f"❌ Error generating TTS: {e}")
            return None
    
    def enhance_audio(self, input_file):
        """Enhance audio quality with post-processing"""
        try:
            print("🎧 Enhancing audio quality...")
            
            # Load audio file
            audio = AudioSegment.from_mp3(input_file)
            
            # Audio enhancement parameters
            target_dbfs = -20  # Target volume level
            sample_rate = 44100  # Standard sample rate
            
            # Normalize audio
            audio = audio.normalize()
            
            # Adjust volume to target level
            change_in_dbfs = target_dbfs - audio.dBFS
            audio = audio + change_in_dbfs
            
            # Convert to mono for better voice clarity
            if audio.channels > 1:
                audio = audio.set_channels(1)
            
            # Set sample rate
            audio = audio.set_frame_rate(sample_rate)
            
            # Apply slight fade in and fade out for professional touch
            audio = audio.fade_in(500)  # 0.5 second fade in
            audio = audio.fade_out(1000)  # 1 second fade out
            
            # Export enhanced audio
            enhanced_file = os.path.join(self.output_dir, 'temp_enhanced.mp3')
            audio.export(enhanced_file, format="mp3", bitrate="192k")
            
            print(f"✅ Audio enhanced: {enhanced_file}")
            return enhanced_file
            
        except Exception as e:
            print(f"❌ Error enhancing audio: {e}")
            return input_file
    
    def add_metadata(self, audio_file):
        """Add metadata to the MP3 file"""
        try:
            print("📝 Adding metadata...")
            
            # Create final output with metadata
            final_file = os.path.join(self.output_dir, self.output_file)
            
            # Copy file to final location
            import shutil
            shutil.copy2(audio_file, final_file)
            
            # Add metadata using mutagen if available
            try:
                from mutagen.easyid3 import EasyID3
                from mutagen.mp3 import MP3
                
                audio = MP3(final_file, ID3=EasyID3)
                
                # Add metadata using direct assignment
                if audio.tags is None:
                    audio.add_tags()
                
                audio.tags['TIT2'] = EasyID3.TIT2(encoding=3, text='Zombie Project System Overview - Bengali')
                audio.tags['TPE1'] = EasyID3.TPE1(encoding=3, text='Zombie Project')
                audio.tags['TALB'] = EasyID3.TALB(encoding=3, text='Documentation Audio')
                audio.tags['TCON'] = EasyID3.TCON(encoding=3, text='Speech')
                audio.tags['TDRC'] = EasyID3.TDRC(encoding=3, text='2026')
                audio.tags['COMM'] = EasyID3.COMM(encoding=3, desc='', text='Natural Bengali TTS using Google Text-to-Speech')
                
                audio.save()
                print("✅ Metadata added successfully")
                
            except Exception as e:
                print(f"⚠️  Metadata error: {e}, continuing without metadata")
            
            return final_file
            
        except Exception as e:
            print(f"❌ Error adding metadata: {e}")
            return audio_file
    
    def cleanup_temp_files(self, *temp_files):
        """Clean up temporary files"""
        for temp_file in temp_files:
            try:
                if os.path.exists(temp_file):
                    os.remove(temp_file)
                    print(f"🗑️  Cleaned up: {temp_file}")
            except Exception as e:
                print(f"⚠️  Could not clean up {temp_file}: {e}")
    
    def generate_final_audio(self):
        """Main method to generate the final Bengali TTS audio"""
        print("🚀 Starting Bengali TTS generation process...")
        print("=" * 50)
        
        # Step 1: Read script
        script = self.read_script()
        if not script:
            print("❌ Failed to read script")
            return False
        
        script_length = len(script)
        print(f"📄 Script loaded: {script_length} characters")
        
        # Step 2: Generate TTS audio
        temp_tts_file = self.generate_tts_audio(script)
        if not temp_tts_file:
            print("❌ Failed to generate TTS audio")
            return False
        
        # Step 3: Enhance audio quality
        enhanced_file = self.enhance_audio(temp_tts_file)
        
        # Step 4: Add metadata
        final_file = self.add_metadata(enhanced_file)
        
        # Step 5: Cleanup
        self.cleanup_temp_files(temp_tts_file, enhanced_file)
        
        # Step 6: Verify output
        if os.path.exists(final_file):
            file_size = os.path.getsize(final_file) / (1024 * 1024)  # MB
            print("=" * 50)
            print("🎉 SUCCESS! Bengali TTS audio generated successfully!")
            print(f"📍 Output file: {final_file}")
            print(f"📊 File size: {file_size:.2f} MB")
            print(f"🕐 Generated at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
            print("=" * 50)
            return True
        else:
            print("❌ Final file not found")
            return False

def main():
    """Main function"""
    print("🎤 Google TTS Bengali Audio Generator")
    print("=====================================")
    
    # Check if script file exists
    script_file = 'home/sahon/zombie/documentation/tts_script_bengali_enhanced.txt'
    if not os.path.exists(script_file):
        print(f"❌ Script file not found: {script_file}")
        sys.exit(1)
    
    # Create generator and run
    generator = BengaliTTSGenerator()
    success = generator.generate_final_audio()
    
    if success:
        print("\n🎵 You can now play the generated MP3 file!")
        print("🔊 Use: vlc home/sahon/zombie/documentation/zombie_project_overview_bengali_natural.mp3")
    else:
        print("\n❌ Failed to generate audio")
        sys.exit(1)

if __name__ == "__main__":
    main()